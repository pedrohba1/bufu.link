<script lang="ts" context="module">
  // This page gets its data via the load function in +page.ts
</script>

<script lang="ts">
  type Article = {
    slug: string;
    title: string;
    date: string;
    author?: string;
    excerpt?: string;
    content?: string;
  };

  export let data: { article: Article };

  const article = data.article;
</script>

<article>
  <h1>{article.title}</h1>
  <p class="meta">
    {new Date(article.date).toLocaleDateString()}
    {article.author ? `• by ${article.author}` : ""}
  </p>
  <!-- {#if article.excerpt} -->
  <!--   <p class="excerpt">{article.excerpt}</p> -->
  <!-- {/if} -->
  {#if article.content}
    <div class="content" aria-label="Article body">{@html article.content}</div>
  {/if}
  <hr />
  <footer class="article-footer">
    <img src="/frog.svg" width="140" height="86" alt="Frog illustration" />
    <p>Carrying a little pond charm to the end of the read.</p>
  </footer>
</article>

<style>
  article {
    max-width: 720px;
    margin: 0 auto;
    padding: 2rem 1rem;
  }
  .meta {
    color: var(--text-muted);
    font-size: 0.95rem;
    margin-bottom: 1rem;
  }
  .excerpt {
    font-style: italic;
    color: var(--text-muted);
  }
  .content {
    line-height: 1.7;
  }
  .content :global(p) {
    margin: 1rem 0;
  }
  .content :global(h2),
  .content :global(h3),
  .content :global(h4) {
    margin: 2rem 0 1rem;
  }

  .article-footer {
    margin-top: 2rem;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.6rem;
    color: var(--text-muted);
  }

  .article-footer img {
    filter: brightness(0.95);
  }
</style>
