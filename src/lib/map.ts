import dkSvgRaw from '../assets/dk.svg?raw'

export interface ShapeDef {
  tag: string
  attrs: Record<string, string>
}

export interface MunicipalityDef {
  id: string
  shapes: ShapeDef[]
}

export interface LegendTextDef {
  class: string | null
  transform: string
}

export interface TitleDef {
  class: string | null
  transform: string
}

const doc = new DOMParser().parseFromString(dkSvgRaw, 'image/svg+xml')
const svgRoot = doc.documentElement

const byId = (id: string): Element => doc.getElementById(id) as Element

/** A shape of a municipality: keeps its geometry, drops class/id so the
 *  fill can be driven reactively through the `fill` attribute. */
function toShape(el: Element): ShapeDef {
  const attrs: Record<string, string> = {}
  for (const attr of Array.from(el.attributes)) {
    if (attr.name === 'id' || attr.name === 'class') continue
    attrs[attr.name] = attr.value
  }
  return { tag: el.tagName, attrs }
}

// --- municipalities ---------------------------------------------------------
// dk.svg keeps all 98 municipalities as the children of the layer "Layer_2".
// Multi-part municipalities (islands, bays) are wrapped in a <g>; the group's
// id is the municipality name. Leading underscores in the artwork (e.g.
// "_Ærø", used to keep SVG ids starting with a letter-safe character in some
// editors) are stripped: the id doubles as the display name in the popup.
const cleanId = (raw: string): string => raw.replace(/^_+/, '')

const municipalitiesLayer = byId('Layer_2')
export const municipalities: MunicipalityDef[] = Array.from(
  municipalitiesLayer.children
).map((el) => {
  if (el.tagName === 'g') {
    return { id: cleanId(el.id), shapes: Array.from(el.children).map(toShape) }
  }
  return { id: cleanId(el.id), shapes: [toShape(el)] }
})

export const municipalityIds: string[] = municipalities.map((m) => m.id)

// --- legend -----------------------------------------------------------------
// The seven legend labels (left column of the "Point_Legend" box) are removed
// from the static decoration markup and rendered reactively, so they follow
// the active language. Everything else (color chips, "N pt" column, map name
// labels, the two frames) stays static.
const pointLegend = byId('Point_Legend')
export const legendTexts: LegendTextDef[] = []
for (const el of Array.from(pointLegend.children)) {
  if (el.tagName !== 'text') continue
  const match = el.getAttribute('transform')?.match(/translate\(\s*([\d.]+)/)
  const x = match ? parseFloat(match[1]) : Number.POSITIVE_INFINITY
  if (x < 100) {
    legendTexts.push({
      class: el.getAttribute('class'),
      transform: el.getAttribute('transform') ?? ''
    })
    el.remove()
  }
}

// --- title ------------------------------------------------------------------
// "DK Level N" is rendered reactively; capture its style from the artwork.
const titleEl = byId('DK_Level_0')
export const titleDef: TitleDef = {
  class: titleEl.getAttribute('class'),
  transform: titleEl.getAttribute('transform') ?? ''
}
titleEl.remove()

// --- static decorations -----------------------------------------------------
const decorationsLayer = byId('Layer_1-2')
const serializer = new XMLSerializer()
export const decorationsHtml: string = Array.from(decorationsLayer.children)
  .map((el) => serializer.serializeToString(el))
  .join('')

// --- styles and geometry ----------------------------------------------------
export const viewBox: string = svgRoot.getAttribute('viewBox') ?? '0 0 1618 1249'
export const artworkCss: string = svgRoot.querySelector('defs')?.textContent ?? ''

// The artwork references desktop fonts (LucidaSans-Demi / ArialRoundedMTBold)
// that are not available everywhere; route all map text through the embedded
// "slice" font so the on-screen map and the exported image match.
const sliceFontFamily = `slice, 'Lucida Sans', 'Trebuchet MS', sans-serif`

// Region styling lives inside the SVG itself (not in the app stylesheet) on
// purpose: the exported image is a standalone SVG, and a CSS `fill` rule in
// the app would out-cascade the reactive `fill` presentation attributes that
// carry the selected levels.
export const mapCss: string = `${artworkCss}
#Municipalities polygon,
#Municipalities path,
#Municipalities polyline {
  fill-rule: evenodd;
  clip-rule: evenodd;
  stroke: #000;
  stroke-width: 2px;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-miterlimit: 10;
}
svg.hide-labels #Labels {
  display: none;
}
text, tspan {
  font-family: ${sliceFontFamily} !important;
  font-weight: 400 !important;
}`
