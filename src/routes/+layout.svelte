<script lang="ts">
  import { onMount } from "svelte";
  import "../app.css";
  import ArticleFooter from "$lib/ArticleFooter.svelte";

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
</script>

<!-- <div class="theme-toggle" aria-label="Toggle theme"> -->
<!--   <button on:click={toggleTheme} class="theme-btn" title="Toggle theme"> -->
<!--     {theme === "dark" ? "Light Mode" : "Dark Mode"} -->
<!--   </button> -->
<!-- </div> -->
<div class="page-shell">
  <slot />
</div>
<hr class="footer-divider" aria-hidden="true" />
<ArticleFooter />

<style>
  :global(:root) {
    --bg: #fcf9f3;
    --bg-card: #fffdfa;
    --text: #1c170c;
    --link: #f28534;
    --text-muted: rgba(28, 23, 12, 0.75);
    --shadow: rgba(0, 0, 0, 0.1);
    --shadow-hover: rgba(0, 0, 0, 0.18);
  }

  :global(body) {
    margin: 0;
    padding: 0;
    font-family:
      "Noto Serif",
      Georgia,
      "Times New Roman",
      serif,
      system-ui,
      -apple-system,
      "Inter",
      Roboto,
      sans-serif;
    background: var(--bg);
    color: var(--text);
  }

  :global(body a) {
    color: var(--link);
    text-decoration: none;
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
</style>
