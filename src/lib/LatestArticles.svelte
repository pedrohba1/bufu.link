<script lang="ts">
  import { browser } from "$app/environment";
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

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });

  const fetchArticles = async () => {
    loading = true;
    try {
      // Fetch only the articles in the visitor's language so the home page
      // lists a single version of each article.
      const res = await fetch(
        `/api/articles?language=${encodeURIComponent($languageStore)}`
      );
      if (res.ok) {
        articles = await res.json();
      }
    } catch {
      // ignore
    } finally {
      loading = false;
    }
  };

  // Fetch on mount and re-fetch whenever the language changes (browser-only).
  $: $languageStore, browser && fetchArticles();
</script>

<div
  class="flex full flex-col items-center text-left"
  aria-label={translate($languageStore, "latest.title")}
>
  <h2 class="font-semibold">{translate($languageStore, "latest.title")}</h2>

  {#if loading}
    <p class="mt-4">{translate($languageStore, "latest.loading")}</p>
  {:else if articles.length === 0}
    <p class="mt-4">{translate($languageStore, "latest.empty")}</p>
  {:else}
      <ul class="mt-6 w-full list-none p-0 pl-0 latest-articles__list">
      {#each articles as article}
        <li
          class="py-5"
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
  .latest-articles__list {
    padding-inline-start: 0;
  }

  .tag-list {
    list-style: none;
    margin: 0.75rem 0 1.25rem;
    padding: 0;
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
