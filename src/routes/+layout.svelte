<script lang="ts">
  import { onMount } from "svelte";
  import "../app.css";
  import ArticleFooter from "$lib/ArticleFooter.svelte";
  import { languageStore } from "$lib/stores/language";
  import { page } from "$app/stores";

  const NAV_LINKS = [
    { href: "/notebook", label: "Notebook" },
    { href: "/thoughts", label: "Thoughts" },
    { href: "/about", label: "About" },
  ];

  type Theme = "dark" | "light";

  const setThemeAttr = (value: Theme) => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-theme", value);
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
  let isSettingsOpen = false;
  let pickerElement: HTMLDivElement | null = null;
  let settingsElement: HTMLDivElement | null = null;

  const toggleMenu = () => {
    isMenuOpen = !isMenuOpen;
  };

  const toggleSettings = () => {
    isSettingsOpen = !isSettingsOpen;
  };

  const closeSettings = (event: FocusEvent) => {
    const related = event.relatedTarget as Node | null;
    if (!settingsElement || (related && settingsElement.contains(related))) return;
    isSettingsOpen = false;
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

  $: themeIcon = theme === "dark" ? "sun" : "moon";
  $: themeLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  $: isDev = $page.url.pathname.startsWith("/dev");
</script>

{#if isDev}
  <slot />
{:else}
<div class="page-shell">
  <header class="page-nav">
    <a href="/" class="nav-logo" aria-label="Home">
      <img src="casinha.svg" alt="" class="nav-logo-img invert-dark" />
    </a>
    <nav class="nav-links" aria-label="Main navigation">
      {#each NAV_LINKS as link}
        <a href={link.href} class="nav-link">{link.label}</a>
      {/each}
    </nav>
    <div class="nav-actions">
      <button
        class="theme-toggle-btn"
      type="button"
      on:click={toggleTheme}
      title={themeLabel}
      aria-label={themeLabel}
    >
      {#if theme === "dark"}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="20" height="20">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/>
          <line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/>
          <line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
      {:else}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="20" height="20">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
      {/if}
    </button>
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

    <div
      class="settings-picker"
      bind:this={settingsElement}
      on:focusout={closeSettings}
    >
      <button
        class="settings-btn"
        type="button"
        aria-label="Settings"
        aria-haspopup="true"
        aria-expanded={isSettingsOpen}
        on:click={toggleSettings}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
        </svg>
      </button>

      {#if isSettingsOpen}
        <div class="settings-dropdown">
          <button
            class="settings-dropdown-item"
            type="button"
            on:click={() => { toggleTheme(); isSettingsOpen = false; }}
          >
            {#if theme === "dark"}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/>
                <line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
              <span>Light mode</span>
            {:else}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
              <span>Dark mode</span>
            {/if}
          </button>
          <div class="settings-dropdown-divider"></div>
          {#each supportedLanguages as code}
            <button
              type="button"
              class="settings-dropdown-item"
              on:click={() => { selectLanguage(code); isSettingsOpen = false; }}
            >
              <span>{LANGUAGE_LABELS[code] ?? code}</span>
              <span class="locale-code">{code}</span>
            </button>
          {/each}
        </div>
      {/if}
    </div>
    </div>
  </header>
  <slot />
</div>
<hr class="footer-divider" aria-hidden="true" />
<ArticleFooter />
{/if}

<style>
  :global(:root) {
    --bg: #1d2021;
    --bg-card: #282828;
    --text: #d4be98;
    --link: #7daea3;
    --text-muted: rgba(212, 190, 152, 0.65);
    --shadow: rgba(0, 0, 0, 0.35);
    --shadow-hover: rgba(0, 0, 0, 0.5);
    --border: rgba(212, 190, 152, 0.12);
    --input-border: #504945;
    --btn-bg: #7daea3;
    --btn-text: #1d2021;
    --error: #ea6962;

    /* Code block highlighting — gruvbox (dark) for the main site */
    --shiki-background: #282828;
    --shiki-foreground: #ebdbb2;
    --shiki-token-keyword: #fb4934;
    --shiki-token-string: #b8bb26;
    --shiki-token-string-expression: #b8bb26;
    --shiki-token-comment: #928374;
    --shiki-token-constant: #d3869b;
    --shiki-token-function: #fabd2f;
    --shiki-token-parameter: #83a598;
    --shiki-token-punctuation: #a89984;
    --shiki-token-link: #83a598;
    --shiki-token-inserted: #b8bb26;
    --shiki-token-deleted: #fb4934;
    --shiki-token-changed: #fe8019;
  }

  :global([data-theme="light"]) {
    --bg: #fcf9f3;
    --bg-card: #fffdfa;
    --text: #1c170c;
    --link: #0056b3;
    --text-muted: rgba(28, 23, 12, 0.75);
    --shadow: rgba(0, 0, 0, 0.1);
    --shadow-hover: rgba(0, 0, 0, 0.18);
    --border: rgba(28, 23, 12, 0.12);
    --input-border: #d1d5db;
    --btn-bg: #111827;
    --btn-text: white;
    --error: #b91c1c;

    /* Code block highlighting — gruvbox (light) for the main site */
    --shiki-background: #fbf1c7;
    --shiki-foreground: #3c3836;
    --shiki-token-keyword: #9d0006;
    --shiki-token-string: #79740e;
    --shiki-token-string-expression: #79740e;
    --shiki-token-comment: #928374;
    --shiki-token-constant: #8f3f71;
    --shiki-token-function: #b57614;
    --shiki-token-parameter: #076678;
    --shiki-token-punctuation: #7c6f64;
    --shiki-token-link: #076678;
    --shiki-token-inserted: #79740e;
    --shiki-token-deleted: #9d0006;
    --shiki-token-changed: #af3a03;
  }

  :global(body) {
    margin: 0;
    padding: 0;
    font-family: "Merriweather", "PT Serif", "Noto Serif", serif;
    background: var(--bg);
    color: var(--text);
    transition: background 0.3s ease, color 0.3s ease;
  }

  :global(body a) {
    color: var(--link);
    text-decoration: uunderline;
    transition: color 0.15s ease;
  }

  :global([data-theme="dark"] .invert-dark) {
    filter: invert(0.88) hue-rotate(180deg) sepia(0.35) saturate(1.2);
  }

  .footer-divider {
    width: min(720px, 100%);
    margin: 3rem auto 0;
    border: 0;
    border-top: 1px solid var(--border);
  }

  .page-shell {
    width: min(1200px, 100%);
    margin-inline: auto;
    padding-inline: clamp(1.25rem, 3vw, 3rem);
    box-sizing: border-box;
  }

  .page-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    max-width: 720px;
    margin: 0 auto 0;
  }

  .nav-logo {
    display: flex;
    align-items: center;
    text-decoration: none;
    color: var(--text);
    flex-shrink: 0;
  }

  .nav-logo-img {
    height: 2.5rem;
    width: auto;
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 1.8rem;
  }

  .nav-link {
    font-size: 0.85rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: var(--text);
    text-decoration: none;
    opacity: 0.75;
    transition: opacity 0.2s ease;
  }

  .nav-link:hover,
  .nav-link:focus-visible {
    opacity: 1;
  }

  .nav-link:focus-visible {
    outline: 2px solid var(--link);
    outline-offset: 2px;
  }

  .nav-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .theme-toggle-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.2rem;
    height: 2.2rem;
    border: none;
    border-radius: 0.5rem;
    background: transparent;
    color: var(--text);
    cursor: pointer;
    transition: background 0.2s ease, color 0.2s ease;
    flex-shrink: 0;
  }

  .theme-toggle-btn:hover {
    background: var(--text);
    color: var(--bg);
  }

  .theme-toggle-btn:focus-visible {
    outline: 2px solid var(--link);
    outline-offset: 2px;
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
    outline: 2px solid var(--link);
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
    box-shadow: 0 10px 30px var(--shadow);
    border: 1px solid var(--border);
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
    background: color-mix(in srgb, var(--link) 10%, transparent);
    outline: none;
  }

  .locale-code {
    font-variant: petite-caps;
    opacity: 0.7;
  }

  .settings-picker {
    position: relative;
    display: none;
  }

  .settings-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.2rem;
    height: 2.2rem;
    border: none;
    border-radius: 0.5rem;
    background: transparent;
    color: var(--text);
    cursor: pointer;
    transition: background 0.2s ease, color 0.2s ease;
    flex-shrink: 0;
  }

  .settings-btn svg {
    width: 20px;
    height: 20px;
  }

  .settings-btn:hover {
    background: var(--text);
    color: var(--bg);
  }

  .settings-btn:focus-visible {
    outline: 2px solid var(--link);
    outline-offset: 2px;
  }

  .settings-dropdown {
    position: absolute;
    top: calc(100% + 0.35rem);
    right: 0;
    background: var(--bg-card);
    box-shadow: 0 10px 30px var(--shadow);
    border: 1px solid var(--border);
    border-radius: 0.65rem;
    padding: 0.35rem 0;
    min-width: 10rem;
    z-index: 10;
  }

  .settings-dropdown-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    background: transparent;
    border: none;
    padding: 0.5rem 1rem;
    text-align: left;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text);
    cursor: pointer;
  }

  .settings-dropdown-item:hover,
  .settings-dropdown-item:focus-visible {
    background: color-mix(in srgb, var(--link) 10%, transparent);
    outline: none;
  }

  .settings-dropdown-divider {
    height: 1px;
    background: var(--border);
    margin: 0.25rem 0;
  }

  @media (max-width: 640px) {
    .theme-toggle-btn,
    .locale-picker {
      display: none;
    }

    .settings-picker {
      display: flex;
    }

    .page-nav {
      flex-wrap: nowrap;
    }

    .nav-logo-img {
      height: 1.8rem;
    }

    .nav-links {
      gap: 1rem;
    }

    .nav-link {
      font-size: 0.72rem;
    }

    .nav-actions {
      gap: 0.4rem;
    }
  }
</style>
