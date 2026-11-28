<script lang="ts">
  import { onMount } from "svelte";
  import { languageStore } from "$lib/stores/language";
  import { translate } from "$lib/i18n";

  let techArticles: any[] = [];
  let mmoltrpgArticles: any[] = [];
  let loading = true;
  let loadingMmoltrpg = true;

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });

  onMount(() => {
    // Fetch tech + mmoltrpg articles regardless of language (they're only
    // written in English), so the notebook isn't empty for non-en locales.
    fetch(`/api/articles?tag=tech`).then((res) => {
      return res.ok ? res.json() : [];
    }).then((data) => {
      techArticles = data;
      loading = false;
    });
    fetch(`/api/articles?tag=mmoltrpg`).then((res) => {
      return res.ok ? res.json() : [];
    }).then((data) => {
      mmoltrpgArticles = data;
      loadingMmoltrpg = false;
    });
  });
</script>

<div class="notebook-page">
  <h1>{translate($languageStore, "notebook.title")}</h1>
  <p class="intro-text">
    {translate($languageStore, "notebook.intro")}
  </p>
</div>

<div class="wizzardry-section">
  <h2 class="section-heading">{translate($languageStore, "notebook.wizardry")}</h2>
  <p class="section-description">{translate($languageStore, "notebook.wizardryDesc")}</p>
  {#if loading}
    <p class="loading-note">{translate($languageStore, "notebook.wizardryLoading")}</p>
  {:else if techArticles.length === 0}
    <p class="loading-note">{translate($languageStore, "notebook.noTech")}</p>
  {:else}
    <ul class="article-list">
      {#each techArticles as article}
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
          {#if article.tags?.length}
            <ul class="tag-list">
              {#each article.tags as tag}
                <li class="tag-pill"><a href={`/tags/${encodeURIComponent(tag)}`}>{tag}</a></li>
              {/each}
            </ul>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</div>

<div class="mmoltrpg-section">
  <h2 class="section-heading">MMOLTRPG</h2>
  <p class="section-description">{translate($languageStore, "notebook.mmoltrpgDesc")}</p>
  {#if loadingMmoltrpg}
    <p class="loading-note">{translate($languageStore, "notebook.mmoltrpgLoading")}</p>
  {:else if mmoltrpgArticles.length === 0}
    <p class="loading-note">{translate($languageStore, "notebook.noMmoltrpg")}</p>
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
          {#if article.tags?.length}
            <ul class="tag-list">
              {#each article.tags as tag}
                <li class="tag-pill"><a href={`/tags/${encodeURIComponent(tag)}`}>{tag}</a></li>
              {/each}
            </ul>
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
  .section-heading {
    font-weight: 600;
  }
  .loading-note {
    margin-top: 1rem;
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
  .article-list > li {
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

  .tag-list {
    list-style: none;
    padding: 0;
    margin: 0.75rem 0 1.25rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .tag-pill {
    list-style: none;
    font-size: 0.75rem;
    line-height: 1;
    padding: 0.25rem 0.5rem;
    border-radius: 0.25rem;
    background: rgba(128, 128, 128, 0.22);
    color: var(--text-muted);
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