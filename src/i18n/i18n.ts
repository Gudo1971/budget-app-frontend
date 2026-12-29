import { nl } from "./nl"
import { en } from "./en"

export type Lang = "nl" | "en"

const STORAGE_KEY = "budget-app-lang"

// current language state, remembered across reloads
let currentLang: Lang =
  typeof localStorage !== "undefined" && localStorage.getItem(STORAGE_KEY) === "en"
    ? "en"
    : "nl"

// listeners for rerendering components
let listeners: (() => void)[] = []

// translation function; "{name}" placeholders are filled from params
export function t(key: string, params?: Record<string, string | number>): string {
  const parts = key.split(".")
  let obj: any = currentLang === "nl" ? nl : en

  for (const p of parts) {
    obj = obj?.[p]
  }

  const text: string = obj ?? key
  return params
    ? text.replace(/\{(\w+)\}/g, (match, name) => String(params[name] ?? match))
    : text
}

// get current language
export function getLang(): Lang {
  return currentLang
}

// locale for dates and numbers in the current language
export function getLocale() {
  return currentLang === "nl" ? "nl-NL" : "en-IE"
}

export function formatNumber(value: number | string, decimals = 2) {
  return Number(value).toLocaleString(getLocale(), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString(getLocale(), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// month: 1-12
export function monthName(month: number, style: "long" | "short" = "long") {
  const name = new Date(2024, month - 1, 1).toLocaleDateString(getLocale(), {
    month: style,
  })
  return capitalize(name.replace(".", ""))
}

// day: 0 = Sunday
export function dayName(day: number) {
  // 7 January 2024 was a Sunday
  return capitalize(
    new Date(2024, 0, 7 + day).toLocaleDateString(getLocale(), {
      weekday: "long",
    }),
  )
}

// set language + notify listeners
export function setLang(lang: Lang) {
  currentLang = lang
  localStorage.setItem(STORAGE_KEY, lang)
  document.documentElement.lang = lang
  listeners.forEach((fn) => fn())
}

// subscribe to language changes
export function subscribe(fn: () => void) {
  listeners.push(fn)
  return () => {
    listeners = listeners.filter((l) => l !== fn)
  }
}
