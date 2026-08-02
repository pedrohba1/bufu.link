<footer class="article-footer" aria-label="Article footer">
  <img
    src="/frog.svg"
    width="140"
    height="86"
    alt="Frog illustration"
    class="invert-dark"
  />
  <p>The frog does not wash it's own feet</p>
</footer>

<style>
  .article-footer {
    margin-top: 2rem;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.6rem;
    color: var(--text-muted);
  }

  .article-footer img {
    filter: brightness(0.95) invert(0.88) hue-rotate(180deg) sepia(0.35) saturate(1.2);
  }

  [data-theme="light"] .article-footer img {
    filter: brightness(0.95);
  }
</style>
