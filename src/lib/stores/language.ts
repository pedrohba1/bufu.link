import { browser } from "$app/environment";
import { writable } from "svelte/store";
import {
  detectPreferredLanguage,
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
} from "$lib/i18n";

const STORAGE_KEY = "preferred-language";

const defaultLanguage = (): string => {
  if (!browser) return "en";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const normalized = normalizeLanguage(stored);
    if (normalized) return normalized;
  }
  return detectPreferredLanguage();
};

const createLanguageStore = () => {
  const { subscribe, set } = writable(defaultLanguage());

  const persist = (value: string) => {
    if (!browser) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // ignore
    }
  };

  return {
    subscribe,
    setLanguage: (value: string) => {
      const normalized = normalizeLanguage(value) ?? "en";
      persist(normalized);
      set(normalized);
    },
    reset: () => set(defaultLanguage()),
    supported: SUPPORTED_LANGUAGES,
  };
};

export const languageStore = createLanguageStore();
