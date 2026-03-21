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

  export let limit = 5;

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
    params.set("limit", String(limit));
    params.set("language", language);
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

<div
  class="flex full flex-col items-center text-left"
  aria-label="Latest articles"
>
  <h2 class="font-semibold">Latest articles</h2>

  {#if loading}
    <p class="mt-4">Loading latest articles…</p>
  {:else if articles.length === 0}
    <p class="mt-4">No articles yet. Check back soon.</p>
  {:else}
      <ul class="mt-6 w-full list-none p-0 pl-0 latest-articles__list">
      {#each articles as article}
        <li
          class="border-t border-black/10 py-5 dark:border-white/10 first:border-t-0"
        >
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
            <p
              class="mt-2 max-w-[60ch] text-[0.95rem] leading-[1.65] opacity-80 sm:text-[0.98rem]"
            >
              {article.excerpt}
            </p>
          {/if}
        </li>
      {/each}
    </ul>
{/if}
</div>

<style>
  .latest-articles__list {
    padding-inline-start: 0;
  }
</style>
