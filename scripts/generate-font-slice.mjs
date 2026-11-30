// Regenerates src/assets/slice.woff.
//
// Subsets Nunito (Google Fonts, OFL) down to exactly the characters used by
// the map artwork, the legend translations and the HTML UI. The app embeds
// the subset as a data URL so texts render identically on screen and inside
// the exported PNG.
//
// Usage: npm install && npm run generate-font
import { readFile, writeFile } from 'node:fs/promises'
import subsetFont from 'subset-font'

const BASE_CHARACTERS =
  ' 0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.,:;-()\'/&_!'
const DANISH_CHARACTERS = 'æøåÆØÅ'

const FONT_FAMILY = 'Nunito'
const FONT_WEIGHT = '400'
const OUTPUT = 'src/assets/slice.woff'

const svg = await readFile('src/assets/dk.svg', 'utf8')
const i18nSource = await readFile('src/i18n.ts', 'utf8')

const svgTexts = [...svg.matchAll(/>([^<>]+)</g)].map((m) => m[1]).join('')
const i18nTexts = [...i18nSource.matchAll(/'([^']*)'/g)].map((m) => m[1]).join('')

const text = [
  ...new Set((BASE_CHARACTERS + DANISH_CHARACTERS + svgTexts + i18nTexts).split(''))
].join('')

// Unknown user agents make the Google Fonts CSS API respond with TTF URLs.
const cssUrl = `https://fonts.googleapis.com/css2?family=${FONT_FAMILY}:wght@${FONT_WEIGHT}`
const css = await (await fetch(cssUrl, { headers: { 'User-Agent': 'curl/8' } })).text()
const fontUrl = css.match(/url\((https:[^)]+)\)/)?.[1]
if (!fontUrl) {
  throw new Error(`Could not find a font URL in the Google Fonts CSS response:\n${css}`)
}

const fontBuffer = Buffer.from(await (await fetch(fontUrl)).arrayBuffer())
const woff = await subsetFont(fontBuffer, text, { targetFormat: 'woff' })

await writeFile(OUTPUT, woff)
console.log(`Wrote ${OUTPUT}: ${woff.length} bytes covering ${text.length} characters`)
