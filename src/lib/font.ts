import { ref } from 'vue'
import sliceUrl from '../assets/slice.woff?url'

/** @font-face rule with the font inlined as a data URL; injected into the
 *  map's <defs> so it is carried along when the SVG is serialized to an image. */
export const fontFaceCss = ref('')

let fontPromise: Promise<void> | null = null

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return btoa(binary)
}

/** Loads the embedded "slice" font once and makes it available both to the
 *  document (HTML UI) and to the exported SVG (through `fontFaceCss`). */
export function loadSliceFont(): Promise<void> {
  if (fontPromise) return fontPromise
  fontPromise = (async () => {
    const buffer = await (await fetch(sliceUrl)).arrayBuffer()
    const dataUrl = `data:font/woff;base64,${toBase64(buffer)}`
    fontFaceCss.value = `@font-face { font-family: slice; src: url(${dataUrl}); }`
    const face = new FontFace('slice', `url(${dataUrl})`)
    await face.load()
    document.fonts.add(face)
  })()
  return fontPromise
}
