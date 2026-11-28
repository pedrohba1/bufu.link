<script lang="ts">
  import { theme, toggleTheme } from "$lib/stores/theme";
  import { languageStore } from "$lib/stores/language";
  import { translate } from "$lib/i18n";
  import { invalidate } from "$app/navigation";

  const { children } = $props();

  const LANGUAGE_LABELS: Record<string, string> = {
    en: "English",
    pt: "Português",
  };
  const supportedLanguages = languageStore.supported;

  let isLangOpen = $state(false);
  let pickerElement: HTMLDivElement | null = null;

  const toggleLang = () => {
    isLangOpen = !isLangOpen;
  };

  const selectLanguage = (code: string) => {
    languageStore.setLanguage(code);
    isLangOpen = false;
    invalidate("app:lang");
  };

  const closeLang = (event: FocusEvent) => {
    const related = event.relatedTarget as Node | null;
    if (!pickerElement || (related && pickerElement.contains(related))) return;
    isLangOpen = false;
  };

  const themeLabel = $derived(
    $theme === "dark"
      ? translate($languageStore, "theme.switchToLight")
      : translate($languageStore, "theme.switchToDark")
  );
</script>

<div class="dev-shell">
  <header class="dev-topbar">
    <a class="dev-back" href="/dev">bufu.link/dev</a>
    <nav class="dev-nav" aria-label="Dev navigation">
      <a class="dev-nav-link" href="/dev">{translate($languageStore, "dev.writing")}</a>
      <a class="dev-nav-link" href="/dev/portfolio">{translate($languageStore, "dev.portfolio")}</a>
    </nav>
    <div class="dev-actions">
      <button
        class="theme-toggle-btn"
        type="button"
        onclick={toggleTheme}
        title={themeLabel}
        aria-label={themeLabel}
      >
        {#if $theme === "dark"}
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
        onfocusout={closeLang}
      >
        <button
          class="locale-btn"
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isLangOpen}
          onclick={toggleLang}
        >
          <span class="inline-flex mr-1" aria-hidden="true">
            <svg viewBox="0 0 24 24" role="presentation" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.4"/>
              <path d="M2 12h20M12 2c2.5 3 2.5 7 0 10M12 22c-2.5-3-2.5-7 0-10" fill="none" stroke="currentColor" stroke-width="1.4"/>
            </svg>
          </span>
          <span class="locale-code">{$languageStore}</span>
          <span class="locale-chevron" aria-hidden="true">▾</span>
        </button>

        {#if isLangOpen}
          <ul class="locale-menu" role="listbox" aria-label={translate($languageStore, "aria.languageMenu")}>
            {#each supportedLanguages as code}
              <li>
                <button
                  type="button"
                  class="locale-option"
                  role="option"
                  aria-selected={$languageStore === code}
                  onclick={() => selectLanguage(code)}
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
  <main class="dev-main">
    {@render children()}
  </main>
</div>

<style>
  :global(:root) {
    --dev-bg: #0a0a0a;
    --fg: #ededed;
    --fg-muted: #888;
    --dev-border: #262626;
    --code-bg: #0d1117;
  }

  /* Code block highlighting — github-dark (near-black) for /dev only.
     `html:root` beats the root layout's `:root` gruvbox values. */
  :global(html:root) {
    --shiki-background: #0d1117;
    --shiki-foreground: #e6edf3;
    --shiki-token-keyword: #ff7b72;
    --shiki-token-string: #a5d6ff;
    --shiki-token-string-expression: #a5d6ff;
    --shiki-token-comment: #8b949e;
    --shiki-token-constant: #79c0ff;
    --shiki-token-function: #d2a8ff;
    --shiki-token-parameter: #ffa657;
    --shiki-token-punctuation: #e6edf3;
    --shiki-token-link: #a5d6ff;
    --shiki-token-inserted: #7ee787;
    --shiki-token-deleted: #ffa198;
    --shiki-token-changed: #ffa657;
  }

  :global([data-theme="light"]) {
    --dev-bg: #fafafa;
    --fg: #171717;
    --fg-muted: #666;
    --dev-border: #e5e5e5;
    --code-bg: #f5f5f5;
  }

  :global(html:root[data-theme="light"]) {
    --shiki-background: #ffffff;
    --shiki-foreground: #1f2328;
    --shiki-token-keyword: #cf222e;
    --shiki-token-string: #0a3069;
    --shiki-token-string-expression: #0a3069;
    --shiki-token-comment: #6e7781;
    --shiki-token-constant: #0550ae;
    --shiki-token-function: #8250df;
    --shiki-token-parameter: #953800;
    --shiki-token-punctuation: #1f2328;
    --shiki-token-link: #0a3069;
    --shiki-token-inserted: #116329;
    --shiki-token-deleted: #82071e;
    --shiki-token-changed: #953800;
  }

  :global(html) {
    font-size: 100%;
  }

  :global(html body) {
    margin: 0;
    padding: 0;
    background: var(--dev-bg);
    color: var(--fg);
    font-family: "Merriweather", "PT Serif", "Noto Serif", serif;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
    transition: none;
  }

  :global(html body a) {
    color: inherit;
    text-decoration: none;
  }

  .dev-shell {
    max-width: 680px;
    margin: 0 auto;
    padding: 0 1.5rem;
  }

  .dev-topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem 0;
  }

  .dev-back {
    color: var(--fg);
    text-decoration: none;
  }

  .dev-back:hover {
    color: var(--fg-muted);
    text-decoration: underline;
  }

  .dev-nav {
    display: flex;
    align-items: center;
    gap: 1.25rem;
  }

  .dev-nav-link {
    color: var(--fg-muted);
    font-size: 0.85rem;
    font-weight: 600;
  }

  .dev-nav-link:hover {
    color: var(--fg);
    text-decoration: underline;
  }

  .dev-actions {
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
    color: var(--fg);
    cursor: pointer;
    flex-shrink: 0;
  }

  .theme-toggle-btn:hover {
    background: var(--fg);
    color: var(--dev-bg);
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
    color: var(--fg);
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    cursor: pointer;
  }

  .locale-chevron {
    font-size: 0.8rem;
  }

  .locale-menu {
    position: absolute;
    top: calc(100% + 0.35rem);
    right: 0;
    background: var(--dev-bg);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
    border: 1px solid var(--dev-border);
    border-radius: 0.65rem;
    list-style: none;
    margin: 0;
    padding: 0.35rem 0;
    min-width: 11rem;
    z-index: 10;
  }

  .locale-option {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    background: transparent;
    border: none;
    padding: 0.5rem 0.9rem;
    color: var(--fg);
    font-size: 0.85rem;
    cursor: pointer;
    text-align: left;
  }

  .locale-option:hover {
    background: var(--dev-border);
  }

  .locale-code {
    color: var(--fg-muted);
  }
</style>
