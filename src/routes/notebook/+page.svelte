<script lang="ts">
  import { onMount } from "svelte";
  import { languageStore } from "$lib/stores/language";

  type Article = {
    slug: string;
    title: string;
    date: string;
    excerpt?: string;
    language?: string;
  };

  let articles: Article[] = [];
  let techArticles: Article[] = [];
  let loading = true;
  let currentLanguage = "en";

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });

  const buildUrl = (language: string) => {
    const params = new URLSearchParams();
    params.set("language", language);
    params.set("tag", "notebook");
    return `/api/articles?${params.toString()}`;
  };

  const buildTechUrl = (language: string) => {
    const params = new URLSearchParams();
    params.set("language", language);
    params.set("tag", "tech");
    return `/api/articles?${params.toString()}`;
  };

  const fetchArticles = async (language: string) => {
    loading = true;
    try {
      const res = await fetch(buildUrl(language));
      if (res.ok) {
        articles = await res.json();
      }
    } catch {
      // ignore
    } finally {
      loading = false;
    }
  };

  const fetchTechArticles = async (language: string) => {
    try {
      const res = await fetch(buildTechUrl(language));
      if (res.ok) {
        techArticles = await res.json();
      }
    } catch {
      // ignore
    }
  };

  onMount(() => {
    const unsubscribe = languageStore.subscribe((value) => {
      if (currentLanguage === value && articles.length > 0) return;
      currentLanguage = value;
      fetchArticles(value);
      fetchTechArticles(value);
    });
    return unsubscribe;
  });
</script>

<div class="notebook-page">
  <h1>Notebook</h1>
  {#if loading}
    <p class="opacity-75">Loading…</p>
  {:else if articles.length === 0}
    <p class="opacity-75">No notebook articles yet.</p>
  {:else}
    <ul class="article-list">
      {#each articles as article}
        <li>
          <a href="/articles/{article.slug}">{article.title}</a>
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
    margin-bottom: 2rem;
  }
  .article-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .article-list li {
    padding: 1.25rem 0;
  }
  .article-list a {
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
    line-height: 1.55;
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