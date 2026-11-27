<script lang="ts">
  type Article = {
    slug: string;
    title: string;
    date: string;
    author?: string;
    excerpt?: string;
    content?: string;
  };

  let { data }: { data: { article: Article } } = $props();

  const article = $derived(data.article);

  const formatDate = (date: string) => {
    const [year, month, day] = date.slice(0, 10).split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };
</script>

<article class="post">
  <h1>{article.title}</h1>
  <div class="meta">
    <time datetime={article.date}>{formatDate(article.date)}</time>
    {#if article.author} · {article.author}{/if}
  </div>
  {#if article.content}
    <div class="prose">{@html article.content}</div>
  {/if}
</article>

<style>
  .post {
    padding-bottom: 4rem;
  }

  h1 {
    letter-spacing: -0.02em;
    margin: 0 0 0.5rem;
    font-size: 1.75rem;
    font-weight: 700;
    line-height: 1.25;
  }

  .meta {
    color: var(--fg-muted);
    margin-bottom: 2.5rem;
    font-size: 0.8125rem;
  }

  .prose :global(p) {
    margin-bottom: 1.25rem;
  }

  .prose :global(h2) {
    letter-spacing: -0.01em;
    margin: 2.5rem 0 0.75rem;
    font-size: 1.375rem;
    font-weight: 600;
  }

  .prose :global(h3) {
    margin: 2rem 0 0.5rem;
    font-size: 1.125rem;
    font-weight: 600;
  }

  .prose :global(h4) {
    margin: 1.5rem 0 0.5rem;
    font-size: 1rem;
    font-weight: 600;
  }

  .prose :global(a) {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 2px;
    text-decoration-color: var(--fg-muted);
    transition: text-decoration-color 0.15s;
  }

  .prose :global(a:hover) {
    text-decoration-color: var(--fg);
  }

  .prose :global(strong) {
    font-weight: 600;
  }

  .prose :global(img) {
    border-radius: 4px;
    max-width: 100%;
    height: auto;
    margin: 1.5rem 0;
    display: block;
  }

  .prose :global(blockquote) {
    border-left: 2px solid var(--dev-border);
    color: var(--fg-muted);
    margin: 1.5rem 0;
    padding-left: 1rem;
  }

  .prose :global(hr) {
    border: none;
    border-top: 1px solid var(--dev-border);
    margin: 2rem 0;
  }

  .prose :global(ul) {
    margin-bottom: 1.25rem;
    padding-left: 1rem;
    list-style: "–  ";
  }

  .prose :global(ol) {
    margin-bottom: 1.25rem;
    padding-left: 1.5rem;
  }

  .prose :global(li) {
    margin-bottom: 0.375rem;
  }

  .prose :global(li > ul),
  .prose :global(li > ol) {
    margin-top: 0.375rem;
    margin-bottom: 0;
  }

  .prose :global(code) {
    font-family: "JetBrains Mono", "Fira Code", "Cascadia Code", "Consolas", monospace;
    background: var(--code-bg);
    border-radius: 3px;
    padding: 0.15em 0.35em;
    font-size: 0.875em;
  }

  .prose :global(pre) {
    background: var(--code-bg);
    border-radius: 6px;
    margin: 1.5rem 0;
    padding: 1rem 1.25rem;
    font-size: 0.8125rem;
    line-height: 1.6;
    overflow-x: auto;
  }

  .prose :global(pre code) {
    font-size: inherit;
    background: none;
    border-radius: 0;
    padding: 0;
  }
</style>
