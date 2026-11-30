import { viewBox } from './map'

/** Renders the live map SVG to a square PNG blob (map centered vertically on
 *  the current background color), like the original china-ex / us-level apps. */
export async function renderMapPng(svgEl: SVGSVGElement, background: string): Promise<Blob> {
  const [, , width, height] = viewBox.split(/\s+/).map(Number)

  const clone = svgEl.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width', String(width))
  clone.setAttribute('height', String(height))

  const svgText = new XMLSerializer()
    .serializeToString(clone)
    .replace(/ data-v-[0-9a-f]+="[^"]*"/g, '')

  const svgUrl = URL.createObjectURL(
    new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' })
  )
  try {
    const image = new Image()
    image.src = svgUrl
    await image.decode()

    const ratio = 2
    const canvas = document.createElement('canvas')
    canvas.width = width * ratio
    canvas.height = width * ratio
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas 2D context unavailable')

    context.fillStyle = background
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(
      image,
      0,
      (width - height) * ratio / 2,
      width * ratio,
      height * ratio
    )

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('PNG encoding failed'))),
        'image/png'
      )
    })
  } finally {
    URL.revokeObjectURL(svgUrl)
  }
}
