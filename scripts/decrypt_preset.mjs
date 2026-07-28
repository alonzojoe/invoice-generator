#!/usr/bin/env node
// Decrypts public/invoice-preset.enc back to editable plaintext JSON — the inverse of
// encrypt_preset.mjs. Use it to edit a standing detail without retyping the whole preset
// (the bank logo and signature are large embedded blobs):
//
//   node scripts/decrypt_preset.mjs            # writes preset.json
//   node scripts/decrypt_preset.mjs out.json   # or a path of your choosing
//
// Then edit the file, re-run encrypt_preset.mjs, commit the new .enc, and delete the
// plaintext. The passphrase is prompted for, never taken from argv.

import { readFileSync, writeFileSync } from 'node:fs'
import { webcrypto } from 'node:crypto'
import { createInterface } from 'node:readline'

const PBKDF2_ITERATIONS = 250_000
const SALT_BYTES = 16
const IV_BYTES = 12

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

async function deriveKey(passphrase, salt) {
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
    ['decrypt'],
  )
}

const INPUT = 'public/invoice-preset.enc'
const outputPath = process.argv[2] ?? 'preset.json'

const envelope = Uint8Array.from(atob(readFileSync(INPUT, 'utf8').trim()), (c) =>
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

const key = await deriveKey(passphrase, salt)

let plaintext
try {
  plaintext = await webcrypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
} catch {
  console.error('\nWrong passphrase — could not decrypt.')
  process.exit(1)
}

const preset = JSON.parse(new TextDecoder().decode(plaintext))
writeFileSync(outputPath, `${JSON.stringify(preset, null, 2)}\n`)
console.log(`\nWrote ${outputPath}. Edit it, then re-encrypt:`)
console.log(`  node scripts/encrypt_preset.mjs ${outputPath}`)
console.log('Delete the plaintext when you are done.\n')
