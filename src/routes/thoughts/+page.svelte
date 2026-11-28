<script lang="ts">
  import { onMount } from "svelte";
  import { languageStore } from "$lib/stores/language";
  import { translate } from "$lib/i18n";

  type Article = {
    slug: string;
    title: string;
    date: string;
    excerpt?: string;
    language?: string;
    tags?: string[];
  };

  let articles: Article[] = [];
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
    params.set("tag", "thoughts");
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

  onMount(() => {
    const unsubscribe = languageStore.subscribe((value) => {
      if (currentLanguage === value && articles.length > 0) return;
      currentLanguage = value;
      fetchArticles(value);
    });
    return unsubscribe;
  });
</script>

<div class="thoughts-page">
  <h1>{translate($languageStore, "thoughts.title")}</h1>
  {#if loading}
    <p class="opacity-75">{translate($languageStore, "thoughts.loading")}</p>
  {:else if articles.length === 0}
    <p class="opacity-75">{translate($languageStore, "thoughts.empty")}</p>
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
  .thoughts-page {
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
  .article-list > li {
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
</style>