<script lang="ts">
  import { onMount } from "svelte";
  import { languageStore } from "$lib/stores/language";

  let techArticles: any[] = [];
  let loading = true;

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });

  const buildTechUrl = (language: string) => {
    const params = new URLSearchParams();
    params.set("language", language);
    params.set("tag", "tech");
    return `/api/articles?${params.toString()}`;
  };

  onMount(() => {
    const unsubscribe = languageStore.subscribe((lang) => {
      loading = true;
      fetch(buildTechUrl(lang)).then((res) => {
        if (res.ok) {
          return res.json();
        }
        return [];
      }).then((data) => {
        techArticles = data;
        loading = false;
      });
    });
    return unsubscribe;
  });
</script>

<div class="notebook-page">
  <h1>Notebook</h1>
  <p class="intro-text">
    {#if $languageStore === 'pt'}
      Este é o meu próprio diário, onde anoto coisas técnicas que estão ocorrendo. É principalmente sobre computadores. Vai direto para "pensamentos" se você veio aqui para as divagações aleatórias e esotéricas.
    {:else}
      This is my own notebook, where I take notes on technical stuff that are in the making. It is mostly on things related to computers. Skip to "thoughts" if you are here for the esoterical random yapping.
    {/if}
  </p>
</div>

<div class="wizzardry-section">
  <div class="wizzardry-wrapper">
    <h2 class="font-semibold">All Computer wizzardry</h2>
    {#if loading}
      <p class="mt-4">Loading all computer wizzardry…</p>
    {:else if techArticles.length === 0}
      <p class="mt-4">No tech articles yet.</p>
    {:else}
      <ul class="mt-6 w-full list-none p-0 pl-0">
        {#each techArticles as article}
          <li class="py-5">
            <a
              href={`/articles/${article.slug}`}
              class="inline-block text-base font-bold text-current underline decoration-current underline-offset-2 sm:text-[1.1rem]"
            >
              {article.title}
            </a>
            {#if article.date}
              <span class="mt-1 block text-sm italic font-semibold opacity-90">
                {formatDate(article.date)}
              </span>
            {/if}
            {#if article.excerpt}
              <p class="mt-2 max-w-[60ch] text-[0.95rem] leading-[1.65] opacity-80 sm:text-[0.98rem]">
                {article.excerpt}
              </p>
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</div>

<style>
  .notebook-page {
    max-width: 720px;
    margin: 0 auto;
    padding: 2rem 1rem;
  }
  h1 {
    margin-bottom: 1rem;
  }
  .intro-text {
    margin-bottom: 2.5rem;
    line-height: 1.7;
    opacity: 0.85;
  }
  .wizzardry-section {
    margin-top: 3rem;
    padding-top: 2rem;
    border-top: 1px solid var(--muted);
  }
  .wizzardry-wrapper {
    max-width: 720px;
    margin: 0 auto;
    padding: 0 1rem 2rem;
  }
</style>