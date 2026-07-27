#!/usr/bin/env node
// Encrypts a plaintext invoice preset into public/invoice-preset.enc, the opaque blob
// the app fetches at runtime. Run by hand whenever the standing details change:
//
//   node scripts/encrypt_preset.mjs preset.json
//
// The passphrase is prompted for, never taken from argv, so it stays out of shell
// history. It is not written anywhere — losing it means re-encrypting from plaintext.

import { readFileSync, writeFileSync } from 'node:fs'
import { webcrypto } from 'node:crypto'
import { createInterface } from 'node:readline'

const PBKDF2_ITERATIONS = 250_000
const SALT_BYTES = 16
const IV_BYTES = 12

// One shared line reader, so two prompts against piped stdin don't race for chunks.
let pipedLines = null
function nextPipedLine() {
  pipedLines ??= createInterface({ input: process.stdin })[Symbol.asyncIterator]()
  return pipedLines.next().then(({ value, done }) => (done ? '' : value))
}

async function promptHidden(question) {
  const { stdin, stdout } = process
  stdout.write(question)

  // Piped stdin (scripted use) echoes nothing anyway; raw mode isn't available.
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
    ['encrypt'],
  )
}

const [, , presetPath] = process.argv
if (!presetPath) {
  console.error('usage: node scripts/encrypt_preset.mjs <preset.json>')
  process.exit(1)
}

// Parse before prompting so a malformed file fails fast.
const preset = JSON.parse(readFileSync(presetPath, 'utf8'))

const passphrase = await promptHidden('Passphrase: ')
if (!passphrase) {
  console.error('A passphrase is required.')
  process.exit(1)
}
const confirmation = await promptHidden('Confirm passphrase: ')
if (passphrase !== confirmation) {
  console.error('Passphrases do not match.')
  process.exit(1)
}

const salt = webcrypto.getRandomValues(new Uint8Array(SALT_BYTES))
const iv = webcrypto.getRandomValues(new Uint8Array(IV_BYTES))
const key = await deriveKey(passphrase, salt)
const ciphertext = new Uint8Array(
  await webcrypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(JSON.stringify(preset)),
  ),
)

const envelope = new Uint8Array(salt.length + iv.length + ciphertext.length)
envelope.set(salt, 0)
envelope.set(iv, salt.length)
envelope.set(ciphertext, salt.length + iv.length)

const OUTPUT = 'public/invoice-preset.enc'
writeFileSync(OUTPUT, Buffer.from(envelope).toString('base64'))
console.log(`\nWrote ${OUTPUT} (${Buffer.from(envelope).toString('base64').length} chars).`)
console.log('Commit it — it is ciphertext — then delete your plaintext preset.json.\n')
