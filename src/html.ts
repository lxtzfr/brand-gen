import { readFileSync } from 'fs'
import { basename, extname } from 'path'

const MIME: Record<string, string> = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.ico': 'image/x-icon' }

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export interface LoadedImage { src: string; filename: string; width?: number; height?: number }

/** A path is inlined as a data URL (self-contained page); a data/http URL is kept. Size is read from a PNG header. */
export function loadImage(image: string, fallbackName: string): LoadedImage {
  if (/^(data|https?):/.test(image)) return { src: image, filename: fallbackName }
  const mime = MIME[extname(image).toLowerCase()]
  if (!mime) throw new Error(`socialPreview: unsupported image type "${image}"`)
  const data = readFileSync(image)
  const isPng = data.length > 24 && data.toString('latin1', 1, 4) === 'PNG'
  return {
    src: `data:${mime};base64,${data.toString('base64')}`,
    filename: basename(image),
    ...(isPng && { width: data.readUInt32BE(16), height: data.readUInt32BE(20) }),
  }
}
