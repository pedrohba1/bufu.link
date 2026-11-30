<script lang="ts">
  import { onMount } from "svelte";
  import { languageStore } from "$lib/stores/language";
  import { theme } from "$lib/stores/theme";
  import { translate } from "$lib/i18n";
  import { initExcalidraw } from "$lib/excalidraw/init";

  type Article = {
    slug: string;
    title: string;
    date: string;
    author?: string;
    excerpt?: string;
    tags?: string[];
    image?: string;
    content?: string;
  };

  type Comment = {
    id: number;
    article_slug: string;
    author_name: string;
    email: string | null;
    body: string;
    created_at: string;
  };

  let { data }: { data: { article: Article; comments: Comment[] } } = $props();

  const article = $derived(data.article);

  let comments = $state<Comment[]>(data.comments ?? []);
  let authorName = $state("");
  let email = $state("");
  let body = $state("");
  let isSubmitting = $state(false);
  let submitError = $state("");

  const formatDate = (date: string) => {
    const [year, month, day] = date.slice(0, 10).split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const tagHref = (tag: string) => `/dev/tags/${encodeURIComponent(tag)}`;

  onMount(() => initExcalidraw(document, theme));

  const submitComment = async (event: SubmitEvent) => {
    event.preventDefault();
    submitError = "";
    isSubmitting = true;

    try {
      const response = await fetch(`/api/articles/${article.slug}/comments`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ authorName, email, body }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(
          payload?.message ||
            translate($languageStore, "comments.failedSubmit", { status: response.status })
        );
      }

      const refreshed = await fetch(`/api/articles/${article.slug}/comments`);
      if (!refreshed.ok) {
        throw new Error(translate($languageStore, "comments.failedRefresh"));
      }

      const payload = await refreshed.json();
      comments = payload.comments ?? [];
      body = "";
    } catch (err) {
      submitError =
        err instanceof Error ? err.message : translate($languageStore, "comments.unknownError");
    } finally {
      isSubmitting = false;
    }
  };
</script>

<svelte:head>
  <title>{article.title} · The Pond</title>
</svelte:head>

<article class="post">
  <h1>{article.title}</h1>
  <div class="meta">
    <time datetime={article.date}>{formatDate(article.date)}</time>
    {#if article.author} · {article.author}{/if}
  </div>
  {#if article.tags?.length}
    <ul class="post-tags">
      {#each article.tags as tag}
        <li class="post-tag">
          <a href={tagHref(tag)}>{tag}</a>
        </li>
      {/each}
    </ul>
  {/if}
  {#if article.content}
    <div class="prose">{@html article.content}</div>
  {/if}

  <section class="comments" aria-label={translate($languageStore, "comments.section")}>
    <h2>{translate($languageStore, "comments.title")}</h2>
    <p class="helper">{translate($languageStore, "comments.helper")}</p>

    <form onsubmit={submitComment} class="comment-form" aria-label={translate($languageStore, "comments.leaveComment")}>
      <label>
        {translate($languageStore, "comments.name")}
        <input bind:value={authorName} maxlength="120" placeholder={translate($languageStore, "comments.anonymous")} />
      </label>

      <label>
        {translate($languageStore, "comments.email")}
        <input bind:value={email} type="email" maxlength="255" placeholder="you@example.com" />
      </label>

      <label>
        {translate($languageStore, "comments.body")}
        <textarea bind:value={body} maxlength="5000" required rows="6"></textarea>
      </label>

      {#if submitError}
        <p class="error">{submitError}</p>
      {/if}

      <button type="submit" disabled={isSubmitting || !body.trim()}>
        {isSubmitting ? translate($languageStore, "comments.posting") : translate($languageStore, "comments.post")}
      </button>
    </form>

    {#if comments.length === 0}
      <p class="empty">{translate($languageStore, "comments.empty")}</p>
    {:else}
      <ul class="comment-list">
        {#each comments as comment}
          <li>
            <p class="comment-meta">
              <strong>{comment.author_name}</strong>
              <span>{new Date(comment.created_at).toLocaleString()}</span>
            </p>
            <p class="comment-body">{comment.body}</p>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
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
    margin-bottom: 1rem;
    font-size: 0.8125rem;
  }

  .post-tags {
    list-style: none;
    margin: 0 0 2rem;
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

  .prose :global([data-excalidraw-src]) {
    width: min(1200px, calc(100vw - 2rem));
    min-width: 320px;
    max-width: calc(100vw - 2rem);
    height: 520px;
    min-height: 320px;
    margin: 1.5rem 0 1.5rem 50%;
    transform: translateX(-50%);
    resize: both;
    overflow: hidden;
    border: 1px solid var(--dev-border);
    border-radius: 0.5rem;
    background: #fff;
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

  .comments {
    margin-top: 3rem;
    border-top: 1px solid var(--dev-border);
    padding-top: 2rem;
  }

  .comments h2 {
    margin: 0 0 0.5rem;
    font-size: 1.25rem;
    font-weight: 600;
  }

  .helper {
    color: var(--fg-muted);
    font-size: 0.8125rem;
    margin: 0 0 1rem;
  }

  .comment-form {
    display: grid;
    gap: 0.75rem;
    margin-bottom: 2rem;
  }

  .comment-form label {
    display: grid;
    gap: 0.35rem;
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--fg);
  }

  .comment-form input,
  .comment-form textarea {
    width: 100%;
    border: 1px solid var(--dev-border);
    border-radius: 0.4rem;
    padding: 0.55rem 0.7rem;
    font: inherit;
    font-size: 0.875rem;
    background: var(--dev-bg);
    color: var(--fg);
    box-sizing: border-box;
  }

  .comment-form input:focus,
  .comment-form textarea:focus {
    outline: none;
    border-color: var(--fg-muted);
  }

  .comment-form button {
    width: fit-content;
    border: 1px solid var(--dev-border);
    background: var(--dev-border);
    color: var(--fg);
    border-radius: 0.4rem;
    padding: 0.55rem 0.9rem;
    font: inherit;
    font-size: 0.8125rem;
    cursor: pointer;
    transition: opacity 0.15s ease;
  }

  .comment-form button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .error {
    color: #f85149;
    margin: 0;
    font-size: 0.8125rem;
  }

  .empty {
    color: var(--fg-muted);
    font-size: 0.8125rem;
  }

  .comment-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 1rem;
  }

  .comment-list li {
    border: 1px solid var(--dev-border);
    border-radius: 0.5rem;
    padding: 0.85rem;
  }

  .comment-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin: 0 0 0.45rem;
  }

  .comment-meta strong {
    font-weight: 600;
  }

  .comment-meta span {
    color: var(--fg-muted);
    font-size: 0.75rem;
  }

  .comment-body {
    white-space: pre-wrap;
    margin: 0;
    font-size: 0.875rem;
  }
</style>
