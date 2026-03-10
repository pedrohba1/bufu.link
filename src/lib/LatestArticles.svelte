<script lang="ts">
  import { onMount } from "svelte";

  type Article = {
    slug: string;
    title: string;
    date: string;
    excerpt?: string;
  };

  export let limit = 5;

  let articles: Article[] = [];
  let loading = true;

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });

  onMount(async () => {
    try {
      const res = await fetch(`/api/articles?limit=${limit}`);
      if (res.ok) {
        articles = await res.json();
      }
    } catch {
      // ignore
    } finally {
      loading = false;
    }
  });
</script>

<section class="feed" aria-label="Latest articles">
  <h2>Latest articles</h2>
  {#if loading}
    <p>Loading latest articles…</p>
  {:else if articles.length === 0}
    <p>No articles yet. Check back soon.</p>
  {:else}
    <ul>
      {#each articles as article}
        <li>
          <a href={`/articles/${article.slug}`}>{article.title}</a>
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
</section>

<style>
  .feed {
    color: inherit;
    text-align: left;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    overflow-y: auto;
    gap: 1.25rem;
  }

  .feed h2 {
    text-align: left;
    font-size: clamp(1.6rem, 2vw, 2rem);
    font-weight: 600;
    margin: 0;
  }

  .feed ul {
    list-style: none;
    padding: 0;
    margin: 0;
    width: min(720px, 100%);
  }

  .feed li {
    padding: 1.25rem 0;
    border-top: 1px solid rgba(0, 0, 0, 0.08);
  }

  .feed li:last-child {
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  .feed li a {
    display: inline-block;
    font-size: 1.1rem;
    line-height: 1.4;
    font-weight: 500;
    color: inherit;
    text-decoration: none;
  }

  .feed li a:hover {
    text-decoration: underline;
  }

  .feed .date {
    display: block;
    margin-top: 0.2rem;
    font-size: 0.9rem;
    font-style: italic;
    font-weight: 600;
    opacity: 0.9;
  }

  .feed .excerpt {
    margin: 0.6rem 0 0;
    font-size: 0.98rem;
    line-height: 1.65;
    opacity: 0.82;
    max-width: 60ch;
  }

  @media (max-width: 480px) {
    .feed li {
      padding: 1rem 0;
    }

    .feed li a {
      font-size: 1rem;
    }

    .feed .excerpt {
      font-size: 0.95rem;
    }
  }
</style>
