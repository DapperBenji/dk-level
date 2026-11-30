import { createI18n } from 'vue-i18n'

export type Locale = 'da' | 'en'

export const messages = {
  da: {
    legend: {
      '5': 'Boet her',
      '4': 'Opholdt her',
      '3': 'Overnattet her',
      '2': 'Besøgt her',
      '1': 'Passeret her',
      alt: 'Ønsker at være her',
      '0': 'Har aldrig været her'
    },
    saveImage: 'Gem billede',
    close: 'Luk',
    labels: 'Etiketter',
    holdToSave: 'Hold billedet nede for at gemme på mobil',
    retryHint: 'Hvis teksterne mangler, så prøv at gemme igen',
    languageName: 'Dansk'
  },
  en: {
    legend: {
      '5': 'Lived Here',
      '4': 'Stayed Here',
      '3': 'Visited Here',
      '2': 'Stopped Here',
      '1': 'Passed Here',
      alt: 'Want to be Here',
      '0': 'Never Been Here'
    },
    saveImage: 'Save Image',
    close: 'Close',
    labels: 'Labels',
    holdToSave: 'Press and hold to save on mobile devices',
    retryHint: 'If texts are missing, close and try to save again',
    languageName: 'English'
  }
}

const LOCALE_KEY = 'dk-level-locale'

export function initialLocale(): Locale {
  const saved = localStorage.getItem(LOCALE_KEY)
  return saved === 'en' ? 'en' : 'da'
}

export const i18n = createI18n({
  legacy: false,
  locale: initialLocale(),
  fallbackLocale: 'en',
  messages
})

export function persistLocale(locale: Locale): void {
  localStorage.setItem(LOCALE_KEY, locale)
}
