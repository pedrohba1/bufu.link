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

  let { data }: { data: { articles: Article[] } } = $props();

  const formatDate = (date: string) => {
    const [year, month] = date.slice(0, 10).split("-").map(Number);
    return new Date(year, month - 1).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  const tagHref = (tag: string) => `/dev/tags/${encodeURIComponent(tag)}`;
</script>

<section class="about" aria-label="About">
  <h2 class="about-heading">{translate($languageStore, "dev.about")}</h2>
  <div class="about-prose">
    <p>
      {translate($languageStore, "dev.aboutIntro")}
      <a href="https://thegraph.com" target="_blank" rel="noopener noreferrer">The Graph Protocol</a>.
      {translate($languageStore, "dev.aboutPortfolio")}
      <a href="/dev/portfolio">{translate($languageStore, "dev.here")}</a>.
    </p>
  </div>
</section>

<section class="writing" aria-label="Writing">
  <h2 class="writing-heading">{translate($languageStore, "dev.writing")}</h2>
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
</section>

<style>
  .about {
    margin-bottom: 2.5rem;
  }

  .about-heading {
    margin: 0 0 0.75rem;
    font-size: 0.8125rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--fg-muted);
  }

  .about-prose {
    font-size: 1rem;
    line-height: 1.7;
    color: var(--fg);
  }

  .about-prose p {
    margin: 0;
  }

  .about-prose a {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }

  .about-prose a:hover {
    color: var(--fg-muted);
  }

  .writing-heading {
    margin: 0 0 0.75rem;
    font-size: 0.8125rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--fg-muted);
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
</style>
