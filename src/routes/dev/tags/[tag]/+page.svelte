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

  let { data }: {
    data: {
      tag: string;
      articles: Article[];
      page: number;
      totalPages: number;
      total: number;
    };
  } = $props();

  const formatDate = (value: string) => {
    const [year, month] = value.slice(0, 10).split("-").map(Number);
    return new Date(year, month - 1).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  const tagHref = (tag: string) => `/dev/tags/${encodeURIComponent(tag)}`;
  const pageHref = (page: number) => `/dev/tags/${encodeURIComponent(data.tag)}?page=${page}`;
</script>

<div class="tag-page">
  <h1>{translate($languageStore, "tag.title", { tag: data.tag })}</h1>

  {#if data.articles.length === 0}
    <p class="empty">{translate($languageStore, "tag.empty")}</p>
  {:else}
    <ul class="post-list">
      {#each data.articles as article}
        <li class="post-item">
          <div class="post-left">
            <a class="post-link" href={`/dev/articles/${article.slug}`}>
              <span class="entry-star" aria-hidden="true">★</span>
              {article.title}
            </a>
            {#if article.excerpt}
              <p class="post-excerpt">{article.excerpt}</p>
            {/if}
            {#if article.tags?.length}
              <ul class="post-tags">
                {#each article.tags as tag}
                  <li class="post-tag">
                    <a href={tagHref(tag)}>{tag}</a>
                  </li>
                {/each}
              </ul>
            {/if}
          </div>
          <time class="post-date" datetime={article.date}>{formatDate(article.date)}</time>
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
    padding-bottom: 4rem;
  }

  h1 {
    letter-spacing: -0.02em;
    margin: 0 0 1.5rem;
    font-size: 1.5rem;
    font-weight: 700;
  }

  .empty {
    color: var(--fg-muted);
    font-size: 0.875rem;
  }

  .post-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .post-item {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.875rem 0;
    border-bottom: 1px solid var(--dev-border);
  }

  .post-item:first-child {
    border-top: 1px solid var(--dev-border);
  }

  .post-left {
    min-width: 0;
  }

  .post-link {
    color: var(--fg);
    text-decoration: none;
  }

  .post-link:hover {
    color: var(--fg-muted);
  }

  .entry-star {
    color: var(--fg-muted);
    font-size: 0.75em;
    margin-right: 0.375rem;
  }

  .post-excerpt {
    color: var(--fg-muted);
    font-size: 0.875rem;
    line-height: 1.4;
    margin-top: 0.25rem;
    margin-bottom: 0;
  }

  .post-tags {
    list-style: none;
    margin: 0.5rem 0 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }

  .post-tag {
    background: var(--dev-border);
    color: var(--fg-muted);
    font-size: 0.75rem;
    line-height: 1;
    padding: 0.25rem 0.5rem;
    border-radius: 0.25rem;
  }

  .post-tag a {
    color: inherit;
    text-decoration: none;
  }

  .post-tag a:hover {
    color: var(--fg);
  }

  .post-date {
    color: var(--fg-muted);
    font-size: 0.8125rem;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .pagination {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-top: 2rem;
  }

  .pagination a {
    color: var(--fg);
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .pagination span {
    color: var(--fg-muted);
    font-size: 0.8125rem;
  }
</style>
