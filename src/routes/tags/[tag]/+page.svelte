<script lang="ts">
  import { languageStore } from "$lib/stores/language";
  import { translate } from "$lib/i18n";

  type Article = {
    slug: string;
    title: string;
    date: string;
    excerpt?: string;
    tags?: string[];
  };

  export let data: {
    tag: string;
    articles: Article[];
    page: number;
    totalPages: number;
    total: number;
  };

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });

  const tagHref = (tag: string) => `/tags/${encodeURIComponent(tag)}`;
  const pageHref = (page: number) => `/tags/${encodeURIComponent(data.tag)}?page=${page}`;
</script>

<div class="tag-page">
  <h1>{translate($languageStore, "tag.title", { tag: data.tag })}</h1>

  {#if data.articles.length === 0}
    <p>{translate($languageStore, "tag.empty")}</p>
  {:else}
    <ul class="article-list">
      {#each data.articles as article}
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
                <li class="tag-pill">
                  <a href={tagHref(tag)}>{tag}</a>
                </li>
              {/each}
            </ul>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}

  {#if data.totalPages > 1}
    <nav class="pagination" aria-label="Pagination">
      {#if data.page > 1}
        <a href={pageHref(data.page - 1)}>{translate($languageStore, "tag.prev")}</a>
      {/if}
      <span>{translate($languageStore, "tag.pageOf", { page: data.page, total: data.totalPages })}</span>
      {#if data.page < data.totalPages}
        <a href={pageHref(data.page + 1)}>{translate($languageStore, "tag.next")}</a>
      {/if}
    </nav>
  {/if}
</div>

<style>
  .tag-page {
    max-width: 720px;
    margin: 0 auto;
    padding: 2rem 1rem;
  }
  h1 {
    margin-bottom: 1.5rem;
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
    margin: 0.75rem 0 0;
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
  .tag-pill a {
    color: inherit;
    text-decoration: none;
  }
  .tag-pill a:hover {
    text-decoration: underline;
  }
  .pagination {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-top: 2rem;
  }
  .pagination a {
    text-decoration: underline;
    text-underline-offset: 2px;
    color: var(--text);
  }
  .pagination span {
    color: var(--text-muted);
    font-size: 0.9rem;
  }
</style>
