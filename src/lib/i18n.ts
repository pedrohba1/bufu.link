const LANGUAGE_ALIASES: Record<string, string> = {
  en: "en",
  english: "en",
  pt: "pt",
  portuguese: "pt"
};

/** Languages this site currently surfaces articles for. */
export const SUPPORTED_LANGUAGES = ["pt", "en"];

const stripLocaleSuffix = (value: string) => value.split(/[-_]/)[0];

export const normalizeLanguage = (value?: string) => {
  if (!value) return undefined;
  const normalized = value.trim().toLowerCase();
  const base = stripLocaleSuffix(normalized);
  if (LANGUAGE_ALIASES[base]) return LANGUAGE_ALIASES[base];
  if (SUPPORTED_LANGUAGES.includes(base)) return base;
  return undefined;
};

export const detectPreferredLanguage = () => {
  if (typeof navigator === "undefined") return "en";
  const locale =
    (Array.isArray(navigator.languages) && navigator.languages[0]) ??
    navigator.language ??
    "en";
  return normalizeLanguage(locale) ?? "en";
};
