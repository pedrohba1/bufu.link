import { browser } from "$app/environment";
import { writable } from "svelte/store";
import {
  detectPreferredLanguage,
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
  LANGUAGE_COOKIE_NAME,
} from "$lib/i18n";

const STORAGE_KEY = LANGUAGE_COOKIE_NAME;
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

const readCookie = (): string | undefined => {
  if (!browser) return undefined;
  try {
    const row = document.cookie
      .split("; ")
      .find((entry) => entry.startsWith(`${LANGUAGE_COOKIE_NAME}=`));
    if (!row) return undefined;
    return decodeURIComponent(row.slice(LANGUAGE_COOKIE_NAME.length + 1));
  } catch {
    return undefined;
  }
};

const writeCookie = (value: string) => {
  if (!browser) return;
  try {
    document.cookie = `${LANGUAGE_COOKIE_NAME}=${encodeURIComponent(
      value
    )}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
  } catch {
    // ignore
  }
};

const defaultLanguage = (): string => {
  if (!browser) return "en";

  // 1. Explicit choice (localStorage) — most authoritative.
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const normalized = normalizeLanguage(stored);
    if (normalized) {
      writeCookie(normalized); // keep the server in sync for future SSR
      return normalized;
    }
  }

  // 2. Cookie set by the server (mirrors browser default or a prior choice).
  const fromCookie = normalizeLanguage(readCookie());
  if (fromCookie) return fromCookie;

  // 3. Browser language.
  const detected = detectPreferredLanguage();
  writeCookie(detected);
  return detected;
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
    writeCookie(value);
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
