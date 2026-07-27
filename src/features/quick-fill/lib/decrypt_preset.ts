import type { Invoice } from '@/entities/invoice'

// Must match scripts/encrypt_preset.mjs — changing either side invalidates every
// blob already generated.
const PBKDF2_ITERATIONS = 250_000
const SALT_BYTES = 16
const IV_BYTES = 12

export class WrongPassphraseError extends Error {
  constructor() {
    super('That passphrase did not unlock the preset.')
    this.name = 'WrongPassphraseError'
  }
}

// Uint8Array<ArrayBuffer> rather than plain Uint8Array: Web Crypto's BufferSource
// excludes SharedArrayBuffer-backed views.
function decodeBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value)
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

async function deriveKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  )
}

/**
 * Unpacks `base64(salt || iv || ciphertext)` and decrypts it. AES-GCM is
 * authenticated, so a wrong passphrase fails the integrity tag rather than
 * returning plausible-looking garbage — there is no separate password check.
 */
export async function decryptPreset(envelope: string, passphrase: string): Promise<Invoice> {
  const bytes = decodeBase64(envelope)
  const salt = bytes.slice(0, SALT_BYTES)
  const iv = bytes.slice(SALT_BYTES, SALT_BYTES + IV_BYTES)
  const ciphertext = bytes.slice(SALT_BYTES + IV_BYTES)

  const key = await deriveKey(passphrase, salt)

  let plaintext: ArrayBuffer
  try {
    plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
  } catch {
    throw new WrongPassphraseError()
  }

  return JSON.parse(new TextDecoder().decode(plaintext)) as Invoice
}

export function getEncryptedPreset(): string | null {
  const value = import.meta.env.VITE_INVOICE_PRESET
  return typeof value === 'string' && value.length > 0 ? value : null
}
