<script lang="ts">
  import { onMount } from "svelte";
  import "../app.css";
  import ArticleFooter from "$lib/ArticleFooter.svelte";
  import { languageStore } from "$lib/stores/language";
  import { SUPPORTED_LANGUAGES } from "$lib/i18n";

  type Theme = "dark" | "light";

  const setThemeAttr = (value: Theme) => {
    if (typeof document === "undefined") return;
    if (document.body) {
      document.body.setAttribute("data-theme", value);
    } else {
      document.addEventListener(
        "DOMContentLoaded",
        () => {
          document.body?.setAttribute("data-theme", value);
        },
        { once: true },
      );
    }
  };

  const getStoredTheme = (): Theme | null => {
    if (typeof window === "undefined") return null;
    try {
      const saved = window.localStorage.getItem("theme");
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      // ignore
    }
    return null;
  };

  const resolvePreferredTheme = (): Theme => {
    if (typeof window === "undefined") return "dark";
    const stored = getStoredTheme();
    if (stored) return stored;
    const prefersDark =
      window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
    return prefersDark ? "dark" : "light";
  };

  const initialTheme: Theme = (() => {
    const next = resolvePreferredTheme();
    setThemeAttr(next);
    return next;
  })();

  let theme: Theme = initialTheme;

  const persistTheme = (next: Theme) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem("theme", next);
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    theme = next;
    setThemeAttr(next);
    persistTheme(next);
  };

  onMount(() => {
    const preferred = resolvePreferredTheme();
    if (preferred !== theme) {
      theme = preferred;
      setThemeAttr(preferred);
    }
    languageStore.reset();
  });

  const LANGUAGE_LABELS: Record<string, string> = {
    en: "English",
    pt: "Português",
  };

  const handleLanguageChange = (event: Event) => {
    const select = event.currentTarget as HTMLSelectElement;
    languageStore.setLanguage(select.value);
  };
</script>

<!-- <div class="theme-toggle" aria-label="Toggle theme"> -->
<!--   <button on:click={toggleTheme} class="theme-btn" title="Toggle theme"> -->
<!--     {theme === "dark" ? "Light Mode" : "Dark Mode"} -->
<!--   </button> -->
<!-- </div> -->
<div class="page-shell">
  <div class="layout-toolbar" aria-label="Global settings">
    <div class="language-switcher">
      <label for="language-picker">Language</label>
      <select id="language-picker" value={$languageStore} on:change={handleLanguageChange}>
        {#each SUPPORTED_LANGUAGES as code}
          <option value={code}>{LANGUAGE_LABELS[code] ?? code}</option>
        {/each}
      </select>
    </div>
  </div>
  <slot />
</div>
<hr class="footer-divider" aria-hidden="true" />
<ArticleFooter />

<style>
  :global(:root) {
    --bg: #fcf9f3;
    --bg-card: #fffdfa;
    --text: #1c170c;
    --link: #0056b3; /* A deep, rich blue */

    --text-muted: rgba(28, 23, 12, 0.75);
    --shadow: rgba(0, 0, 0, 0.1);
    --shadow-hover: rgba(0, 0, 0, 0.18);
  }

  :global(body) {
    margin: 0;
    padding: 0;
    font-family: "Palatino", serif;
    background: var(--bg);
    color: var(--text);
  }

  :global(body a) {
    color: var(--link);
    text-decoration: uunderline;
    transition: color 0.15s ease;
  }

  .footer-divider {
    width: min(720px, 100%);
    margin: 3rem auto 0;
    border: 0;
    border-top: 1px solid rgba(28, 23, 12, 0.15);
  }

  .page-shell {
    width: min(1200px, 100%);
    margin-inline: auto;
    padding-inline: clamp(1.25rem, 3vw, 3rem);
    box-sizing: border-box;
  }

  .layout-toolbar {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    margin-bottom: clamp(1rem, 2vw, 1.75rem);
  }

  .language-switcher {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .language-switcher label {
    font-weight: 600;
  }

  .language-switcher select {
    border: 1px solid rgba(28, 23, 12, 0.4);
    background: transparent;
    padding: 0.35rem 0.9rem;
    border-radius: 999px;
    font-size: 0.85rem;
    color: var(--text);
    font-family: inherit;
    cursor: pointer;
    transition: border-color 0.15s ease, color 0.15s ease;
  }

  .language-switcher select:focus-visible {
    outline: 2px solid rgba(0, 86, 179, 0.7);
    outline-offset: 2px;
  }
</style>
