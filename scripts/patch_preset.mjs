#!/usr/bin/env node
// Changes a single field in public/invoice-preset.enc in place: decrypt, set, re-encrypt —
// one passphrase prompt, no hand-editing the JSON (with its large embedded blobs):
//
//   node scripts/patch_preset.mjs payment.method "Bank Transfer"
//
// The key is a dot path into the preset; the value is stored as a string.

import { readFileSync, writeFileSync } from 'node:fs'
import { webcrypto } from 'node:crypto'
import { createInterface } from 'node:readline'

const PBKDF2_ITERATIONS = 250_000
const SALT_BYTES = 16
const IV_BYTES = 12
const FILE = 'public/invoice-preset.enc'

let pipedLines = null
function nextPipedLine() {
  pipedLines ??= createInterface({ input: process.stdin })[Symbol.asyncIterator]()
  return pipedLines.next().then(({ value, done }) => (done ? '' : value))
}

async function promptHidden(question) {
  const { stdin, stdout } = process
  stdout.write(question)

  if (!stdin.isTTY) {
    const line = await nextPipedLine()
    stdout.write('\n')
    return line
  }

  stdin.setRawMode(true)
  stdin.resume()
  let value = ''
  for await (const chunk of stdin) {
    const key = chunk.toString('utf8')
    if (key === '\r' || key === '\n' || key === '\u0004') break
    if (key === '\u0003') {
      stdin.setRawMode(false)
      process.exit(130)
    }
    if (key === '\u007f' || key === '\b') {
      value = value.slice(0, -1)
      continue
    }
    value += key
  }
  stdin.setRawMode(false)
  stdin.pause()
  stdout.write('\n')
  return value
}

async function deriveKey(passphrase, salt, usage) {
  const material = await webcrypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return webcrypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    [usage],
  )
}

function setPath(obj, dotPath, value) {
  const keys = dotPath.split('.')
  let node = obj
  for (const key of keys.slice(0, -1)) {
    if (typeof node[key] !== 'object' || node[key] === null) {
      throw new Error(`No object at "${key}" in path "${dotPath}".`)
    }
    node = node[key]
  }
  node[keys[keys.length - 1]] = value
}

const [, , dotPath, value] = process.argv
if (!dotPath || value === undefined) {
  console.error('usage: node scripts/patch_preset.mjs <dot.path> <value>')
  process.exit(1)
}

const envelope = Uint8Array.from(atob(readFileSync(FILE, 'utf8').trim()), (c) =>
  c.charCodeAt(0),
)
const salt = envelope.slice(0, SALT_BYTES)
const iv = envelope.slice(SALT_BYTES, SALT_BYTES + IV_BYTES)
const ciphertext = envelope.slice(SALT_BYTES + IV_BYTES)

const passphrase = await promptHidden('Passphrase: ')
if (!passphrase) {
  console.error('A passphrase is required.')
  process.exit(1)
}

let preset
try {
  const key = await deriveKey(passphrase, salt, 'decrypt')
  const plaintext = await webcrypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
  preset = JSON.parse(new TextDecoder().decode(plaintext))
} catch {
  console.error('\nWrong passphrase — could not decrypt.')
  process.exit(1)
}

const before = JSON.stringify(preset)
setPath(preset, dotPath, value)
if (JSON.stringify(preset) === before) {
  console.log(`\n"${dotPath}" was already "${value}" — nothing to change.\n`)
  process.exit(0)
}

// Fresh salt + iv on every write (AES-GCM must never reuse an iv under the same key).
const newSalt = webcrypto.getRandomValues(new Uint8Array(SALT_BYTES))
const newIv = webcrypto.getRandomValues(new Uint8Array(IV_BYTES))
const encKey = await deriveKey(passphrase, newSalt, 'encrypt')
const newCiphertext = new Uint8Array(
  await webcrypto.subtle.encrypt(
    { name: 'AES-GCM', iv: newIv },
    encKey,
    new TextEncoder().encode(JSON.stringify(preset)),
  ),
)

const out = new Uint8Array(newSalt.length + newIv.length + newCiphertext.length)
out.set(newSalt, 0)
out.set(newIv, newSalt.length)
out.set(newCiphertext, newSalt.length + newIv.length)
writeFileSync(FILE, Buffer.from(out).toString('base64'))
console.log(`\nSet ${dotPath} = "${value}" and re-encrypted ${FILE}. Commit it.\n`)
