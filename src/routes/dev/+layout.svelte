<script lang="ts">
  const { children } = $props();
</script>

<div class="dev-shell">
  <header class="dev-topbar">
    <a class="dev-back" href="/dev">bufu.link/dev</a>
    <span class="dev-name">Pedro Bufulin</span>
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

  @media (prefers-color-scheme: light) {
    :global(:root) {
      --dev-bg: #fafafa;
      --fg: #171717;
      --fg-muted: #666;
      --dev-border: #e5e5e5;
      --code-bg: #f5f5f5;
    }

    :global(html:root) {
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

  .dev-name {
    color: var(--fg-muted);
  }
</style>
