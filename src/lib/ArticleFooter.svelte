<script lang="ts">
  import { languageStore } from "$lib/stores/language";
  import { translate } from "$lib/i18n";
</script>

<footer class="article-footer" aria-label="Article footer">
  <img
    src="/frog.svg"
    width="140"
    height="86"
    alt="Frog illustration"
    class="invert-dark"
  />
  <p>{translate($languageStore, "footer.frog")}</p>
  <div class="webring-bar">
    <a href="https://xn--sr8hvo.ws/previous">←</a>
    <span>{translate($languageStore, "footer.an")} <a href="https://xn--sr8hvo.ws">IndieWeb Webring</a> 🕸💍</span>
    <a href="https://xn--sr8hvo.ws/next">→</a>
  </div>
  <p class="copyright">© 2026 Pedro Bufulin · I ♥ RSS → <a href="https://iheartrss.com/" target="_blank" rel="noopener">I ♥ RSS</a></p>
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

  .article-footer p {
    margin: 0;
  }
  .copyright {
    font-size: 0.8rem;
  }
  .copyright a {
    color: var(--text-muted);
  }
  .webring-bar {
    font-size: 0.8rem;
    display: flex;
    align-items: center;
    gap: 0.35rem;
    opacity: 0.65;
  }
  .webring-bar a {
    color: var(--link);
    text-decoration: none;
  }
  .webring-bar a:hover {
    text-decoration: underline;
  }

  .article-footer img {
    filter: brightness(0.95) invert(0.88) hue-rotate(180deg) sepia(0.35) saturate(1.2);
  }

  [data-theme="light"] .article-footer img {
    filter: brightness(0.95);
  }
</style>
