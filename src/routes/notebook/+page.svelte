<script lang="ts">
  import { onMount } from "svelte";
  import { languageStore } from "$lib/stores/language";

  let techArticles: any[] = [];
  let mmoltrpgArticles: any[] = [];
  let loading = true;
  let loadingMmoltrpg = true;

  $: filteredTechArticles = techArticles.filter(
    (a) => !a.tags?.includes("mmoltrpg")
  );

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

  const buildMmoltrpgUrl = (language: string) => {
    const params = new URLSearchParams();
    params.set("language", language);
    params.set("tag", "mmoltrpg");
    return `/api/articles?${params.toString()}`;
  };

  onMount(() => {
    const unsubscribe = languageStore.subscribe((lang) => {
      loading = true;
      loadingMmoltrpg = true;
      fetch(buildTechUrl(lang)).then((res) => {
        if (res.ok) {
          return res.json();
        }
        return [];
      }).then((data) => {
        techArticles = data;
        loading = false;
      });
      fetch(buildMmoltrpgUrl(lang)).then((res) => {
        if (res.ok) {
          return res.json();
        }
        return [];
      }).then((data) => {
        mmoltrpgArticles = data;
        loadingMmoltrpg = false;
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
  <h2 class="font-semibold">All Computer wizzardry</h2>
  <p class="section-description">These are articles that I wrote about computers doing stuff. Some of them crazy, most of them completely normal. There are practical and technical things here often.</p>
  {#if loading}
    <p class="mt-4">Loading all computer wizzardry…</p>
  {:else if filteredTechArticles.length === 0}
    <p class="mt-4">No tech articles yet.</p>
  {:else}
    <ul class="article-list">
      {#each filteredTechArticles as article}
        <li>
          <a href={`/articles/${article.slug}`} class="article-link">
            {article.title}
          </a>
          {#if article.date}
            <span class="date">{formatDate(article.date)}</span>
          {/if}
          {#if article.excerpt}
            <p class="excerpt">{article.excerpt}</p>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</div>

<div class="mmoltrpg-section">
  <h2 class="font-semibold">MMOLTRPG</h2>
  <p class="section-description">These are sequences of articles about an ongoing project I'm creating, called mmoltRPG. It is basically an harness & LLM benchmark, roughly speaking, but a fun one where they have so solve a complex problem in a game scene.</p>
  {#if loadingMmoltrpg}
    <p class="mt-4">Loading MMOLTRPG articles…</p>
  {:else if mmoltrpgArticles.length === 0}
    <p class="mt-4">No MMOLTRPG articles yet.</p>
  {:else}
    <ul class="article-list">
      {#each mmoltrpgArticles as article}
        <li>
          <a href={`/articles/${article.slug}`} class="article-link">
            {article.title}
          </a>
          {#if article.date}
            <span class="date">{formatDate(article.date)}</span>
          {/if}
          {#if article.excerpt}
            <p class="excerpt">{article.excerpt}</p>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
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
    max-width: 720px;
    margin: 3rem auto 0;
    padding: 2rem 1rem;
    border-top: 1px solid var(--muted);
  }
  .section-description {
    margin-top: 0.5rem;
    line-height: 1.65;
    opacity: 0.8;
  }
  .mmoltrpg-section {
    max-width: 720px;
    margin: 2rem auto 0;
    padding: 2rem 1rem;
    border-top: 1px solid var(--muted);
  }
  .article-list {
    list-style: none;
    padding: 0;
    margin: 1.5rem 0 0;
  }
  .article-list li {
    padding: 1.25rem 0;
    line-height: 1.5;
  }
  .article-link {
    font-size: 1.05rem;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
    color: var(--text);
  }
  .date {
    display: block;
    margin-top: 0.25rem;
    font-size: 0.9rem;
    font-style: italic;
    opacity: 0.75;
  }
  .excerpt {
    margin-top: 0.5rem;
    opacity: 0.8;
    line-height: 1.5;
  }

  @media (max-width: 640px) {
    .article-link {
      font-size: 1.1rem;
    }
    .excerpt {
      font-size: 1.05rem;
    }
  }
</style>