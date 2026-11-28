<script lang="ts">
  import LatestArticles from "$lib/LatestArticles.svelte";
  import { languageStore } from "$lib/stores/language";
  import { translate } from "$lib/i18n";
</script>

<div class="mx-auto w-full max-w-4xl px-6 py-12 sm:px-8 lg:px-10">
  <section class="text-center mb-24" aria-labelledby="pond-label">
    <h1 id="pond-label" class="sr-only">Homelab</h1>

    <img
      src="frog_with_frens.svg"
      width="400"
      height="400"
      fetchpriority="high"
      alt={translate($languageStore, "home.frogAlt")}
      class="invert-dark mx-auto my-20 h-auto w-full max-w-[480px]"
    />

    <h1 class="text-4xl sm:text-5xl leading-tight">
      <span>{translate($languageStore, "home.title")}</span>
    </h1>

    <p class="mt-3 text-base opacity-80">{translate($languageStore, "home.welcome")}</p>
  </section>

  <section class="mx-auto max-w-[35rem] mb-24" aria-label="Introductory note">
    <p class="text-base leading-8 opacity-85">
      {translate($languageStore, "home.intro")}
    </p>
    <div class="mt-4 text-center">
      <a href="/rss.xml" class="rss-link" aria-label={translate($languageStore, "home.rss")}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <circle cx="6.18" cy="17.82" r="2.18"/>
          <path d="M4 4.44v2.83c7.03 0 12.73 5.7 12.73 12.73h2.83c0-8.59-6.97-15.56-15.56-15.56zm0 5.66v2.83c3.9 0 7.07 3.17 7.07 7.07h2.83c0-5.47-4.43-9.9-9.9-9.9z"/>
        </svg>
        {translate($languageStore, "home.rss")}
      </a>
    </div>
  </section>

  <section class="mx-auto mt-24 mb-24 max-w-[35rem]">
    <LatestArticles />
  </section>

  <div class="h-card" style="display:none;">
    <img class="u-photo" src="/frog_with_frens.svg" alt="" width="100" height="100">
    <a class="p-name u-url" href="https://bufu.link/" rel="me">Pedro Bufulin</a>
    <span class="p-note">This is my own plot of internet land where I cover everything from open source software, music, and computer science wizardry to self-hosting experiments and whatever else I feel like tinkering with at the time.</span>
    <a class="u-email" href="mailto:pedro@bufu.link">pedro@bufu.link</a>
    <a class="p-url u-url" href="https://github.com/pedrohba1" rel="me">GitHub</a>
  </div>
</div>

<style>
  .rss-link {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--link, #0056b3);
    text-decoration: none;
    opacity: 0.85;
    transition: opacity 0.2s ease;
  }

  .rss-link:hover {
    opacity: 1;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    border: 0;
  }

</style>
