<script lang="ts">
  import { languageStore } from "$lib/stores/language";
  import { translate } from "$lib/i18n";
</script>

<div class="about-page">
  <img src="snake.svg" alt="" class="invert-dark about-logo" />
  <h1>{translate($languageStore, "about.title")}</h1>
  <p class="opacity-75">{translate($languageStore, "about.comingSoon")}</p>

  <div class="h-card p-author" style="display: none;">
    <img class="u-photo" src="/frog_with_frens.svg" alt="Frog avatar" width="100" height="100">
    <a href="https://bufu.link" class="p-name p-card-heading">Pedro Bufulin</a>
  </div>
</div>

<style>
  .about-page {
    max-width: 720px;
    margin: 0 auto;
    padding: 2rem 1rem;
  }
  .about-logo {
    max-width: 280px;
    width: 100%;
    height: auto;
    margin-bottom: 2.5rem;
  }
</style>