export interface RegionState {
  /** 0–5, the points scored by the region */
  level: number
  /** true = "want to be here", scores 0 but is colored */
  alt: boolean
}

export interface LevelOption {
  level: number
  alt: boolean
  /** i18n key of the option label */
  key: string
}

const STORAGE_KEY = 'dk-levels'

export const LEVEL_FILLS: Record<number, string> = {
  5: '#FF7E7E',
  4: '#FFB57E',
  3: '#FFE57E',
  2: '#A8FFBE',
  1: '#88AEFF'
}
export const ALT_FILL = '#D6BEFF'
export const BASE_FILL = '#FFFFFF'

export function fillFor(state: RegionState): string {
  if (state.alt) return ALT_FILL
  return LEVEL_FILLS[state.level] ?? BASE_FILL
}

export const LEVEL_OPTIONS: LevelOption[] = [
  { level: 5, alt: false, key: 'legend.5' },
  { level: 4, alt: false, key: 'legend.4' },
  { level: 3, alt: false, key: 'legend.3' },
  { level: 2, alt: false, key: 'legend.2' },
  { level: 1, alt: false, key: 'legend.1' },
  { level: 0, alt: true, key: 'legend.alt' },
  { level: 0, alt: false, key: 'legend.0' }
]

export function createDefaultLevels(ids: string[]): Record<string, RegionState> {
  return Object.fromEntries(ids.map((id) => [id, { level: 0, alt: false }]))
}

/** Restore the saved progress: one character per municipality,
 *  "0"–"5" for levels and "-" for "want to be here". */
export function loadLevels(ids: string[]): Record<string, RegionState> {
  const levels = createDefaultLevels(ids)
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw && new RegExp(`^[0-5-]{${ids.length}}$`).test(raw)) {
    ids.forEach((id, i) => {
      const char = raw[i]
      levels[id] = char === '-' ? { level: 0, alt: true } : { level: Number(char), alt: false }
    })
  }
  return levels
}

export function saveLevels(ids: string[], levels: Record<string, RegionState>): void {
  const serialized = ids
    .map((id) => {
      const state = levels[id]
      return state.alt ? '-' : String(state.level)
    })
    .join('')
  localStorage.setItem(STORAGE_KEY, serialized)
}
