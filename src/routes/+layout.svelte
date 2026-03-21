<script lang="ts">
  import { onMount } from "svelte";
  import "../app.css";
  import ArticleFooter from "$lib/ArticleFooter.svelte";
  import { languageStore } from "$lib/stores/language";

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
  });

  const LANGUAGE_LABELS: Record<string, string> = {
    en: "English",
    pt: "Português",
  };

  const supportedLanguages = languageStore.supported;
  let isMenuOpen = false;
  let pickerElement: HTMLDivElement | null = null;

  const toggleMenu = () => {
    isMenuOpen = !isMenuOpen;
  };

  const selectLanguage = (code: string) => {
    languageStore.setLanguage(code);
    isMenuOpen = false;
  };

  const closeMenu = (event: FocusEvent) => {
    const related = event.relatedTarget as Node | null;
    if (!pickerElement || (related && pickerElement.contains(related))) return;
    isMenuOpen = false;
  };
</script>

<!-- <div class="theme-toggle" aria-label="Toggle theme"> -->
<!--   <button on:click={toggleTheme} class="theme-btn" title="Toggle theme"> -->
<!--     {theme === "dark" ? "Light Mode" : "Dark Mode"} -->
<!--   </button> -->
<!-- </div> -->
<div class="page-shell pt-8">
  <header class="page-nav pt-8">
    <div class="nav-section nav-left"></div>
    <div class="nav-section nav-center"></div>
    <div class="nav-section nav-right">
      <div
        class="locale-picker"
        bind:this={pickerElement}
        on:focusout={closeMenu}
      >
        <button
          class="locale-btn"
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isMenuOpen}
          on:click={toggleMenu}
        >
          <span class="inline-flex mr-1" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              role="presentation"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                fill="none"
                stroke="currentColor"
                stroke-width="1.4"
              />
              <path
                d="M2 12h20M12 2c2.5 3 2.5 7 0 10M12 22c-2.5-3-2.5-7 0-10"
                fill="none"
                stroke="currentColor"
                stroke-width="1.4"
              />
            </svg>
          </span>
          <span class="locale-code">{$languageStore}</span>
          <span class="locale-chevron" aria-hidden="true">▾</span>
        </button>

        {#if isMenuOpen}
          <ul class="locale-menu" role="listbox" aria-label="Language menu">
            {#each supportedLanguages as code}
              <li>
                <button
                  type="button"
                  class="locale-option"
                  role="option"
                  aria-selected={$languageStore === code}
                  on:click={() => selectLanguage(code)}
                >
                  <span>{LANGUAGE_LABELS[code] ?? code}</span>
                  <span class="locale-code">{code}</span>
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </div>
  </header>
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

  .nav-section {
    flex: 1;
  }

  .nav-center {
    text-align: center;
  }

  .nav-right {
    display: flex;
    justify-content: flex-end;
    position: relative;
  }

  .locale-picker {
    position: relative;
  }

  .locale-btn {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    border: none;
    background: none;
    padding: 0;
    color: var(--text);
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: pointer;
  }

  .locale-btn:focus-visible {
    outline: 2px solid rgba(0, 86, 179, 0.55);
    outline-offset: 2px;
  }

  .locale-chevron {
    font-size: 0.8rem;
  }

  .locale-menu {
    position: absolute;
    top: calc(100% + 0.35rem);
    right: 0;
    background: var(--bg-card);
    box-shadow: 0 10px 30px rgba(28, 23, 12, 0.15);
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 0.65rem;
    list-style: none;
    margin: 0;
    padding: 0.35rem 0;
    min-width: 11rem;
    z-index: 10;
  }

  .locale-option {
    width: 100%;
    background: transparent;
    border: none;
    padding: 0.45rem 1rem;
    text-align: left;
    font-size: 0.85rem;
    color: var(--text);
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    cursor: pointer;
  }

  .locale-option:hover,
  .locale-option:focus-visible {
    background: rgba(0, 86, 179, 0.1);
    outline: none;
  }

  .locale-code {
    font-variant: petite-caps;
    opacity: 0.7;
  }
</style>
