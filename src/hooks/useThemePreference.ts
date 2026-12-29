import { useSyncExternalStore } from "react";

export type ThemePreference = "light" | "dark" | "system";

// Separate from Chakra's own key, which only ever holds the resolved light/dark.
const STORAGE_KEY = "theme-preference";
const listeners = new Set<() => void>();

function read(): ThemePreference {
  const value = localStorage.getItem(STORAGE_KEY);
  return value === "light" || value === "dark" ? value : "system";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setThemePreference(preference: ThemePreference) {
  localStorage.setItem(STORAGE_KEY, preference);
  listeners.forEach((listener) => listener());
}

export function useThemePreference() {
  return useSyncExternalStore(subscribe, read);
}
