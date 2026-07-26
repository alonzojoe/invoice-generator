export const MAX_IMAGE_BYTES = 2 * 1024 * 1024 // 2 MB

/**
 * Read an image File into a base64 data URL, entirely in the browser (no upload).
 * Rejects non-images and files over {@link MAX_IMAGE_BYTES} with a user-facing message.
 */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file.'))
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error('Image must be 2 MB or smaller.'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Could not read the image.'))
    reader.readAsDataURL(file)
  })
}
