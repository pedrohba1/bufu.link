import { browser } from "$app/environment";
import { writable } from "svelte/store";

export type Theme = "dark" | "light";

const STORAGE_KEY = "theme";

const getStoredTheme = (): Theme | null => {
  if (!browser) return null;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
};

export const resolvePreferredTheme = (): Theme => {
  if (!browser) return "dark";
  const stored = getStoredTheme();
  if (stored) return stored;
  const prefersDark =
    window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
  return prefersDark ? "dark" : "light";
};

export const theme = writable<Theme>(resolvePreferredTheme());

// Keep the <html data-theme> attribute and localStorage in sync with the store,
// so the main site and /dev always agree on the active theme.
theme.subscribe((value) => {
  if (!browser) return;
  document.documentElement.setAttribute("data-theme", value);
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // ignore
  }
});

export const toggleTheme = (): void => {
  theme.update((value) => (value === "dark" ? "light" : "dark"));
};
