<script lang="ts" context="module">
  // This page gets its data via the load function in +page.ts
</script>

<script lang="ts">
  import { onMount } from "svelte";
  import { languageStore } from "$lib/stores/language";
  import { translate } from "$lib/i18n";

  type Article = {
    slug: string;
    title: string;
    date: string;
    author?: string;
    excerpt?: string;
    tags?: string[];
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

  export let data: { article: Article; comments: Comment[] };

  const article = data.article;
  let comments: Comment[] = data.comments ?? [];

  let authorName = '';
  let email = '';
  let body = '';
  let isSubmitting = false;
  let submitError = '';

  const submitComment = async () => {
    submitError = '';
    isSubmitting = true;

    try {
      const response = await fetch(`/api/articles/${article.slug}/comments`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ authorName, email, body })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.message || translate($languageStore, "comments.failedSubmit", { status: response.status }));
      }

      const refreshed = await fetch(`/api/articles/${article.slug}/comments`);
      if (!refreshed.ok) {
        throw new Error(translate($languageStore, "comments.failedRefresh"));
      }

      const payload = await refreshed.json();
      comments = payload.comments ?? [];
      body = '';
    } catch (err) {
      submitError = err instanceof Error ? err.message : translate($languageStore, "comments.unknownError");
    } finally {
      isSubmitting = false;
    }
  };

  // Mount any embedded Excalidraw diagrams. The heavy editor bundle is loaded
  // lazily and only when the article actually contains a diagram.
  onMount(async () => {
    const nodes = document.querySelectorAll<HTMLElement>('[data-excalidraw-src]');
    if (nodes.length === 0) return;
    const { mountExcalidraw } = await import('$lib/excalidraw/mount');
    nodes.forEach((node) => {
      const src = node.getAttribute('data-excalidraw-src');
      if (src) mountExcalidraw(node, src);
    });
  });
</script>

<article>
  <h1>{article.title}</h1>
  <p class="meta">
    {new Date(article.date).toLocaleDateString()}
    {article.author ? `• ${translate($languageStore, "comments.by")} ${article.author}` : ""}
  </p>
  {#if article.tags?.length}
    <ul class="tag-list">
      {#each article.tags as tag}
        <li class="tag-pill">
          <a href={`/tags/${encodeURIComponent(tag)}`}>{tag}</a>
        </li>
      {/each}
    </ul>
  {/if}
  {#if article.content}
    <div class="content" aria-label="Article body">{@html article.content}</div>
  {/if}

  <section class="comments" aria-label={translate($languageStore, "comments.section")}>
    <h2>{translate($languageStore, "comments.title")}</h2>
    <p class="helper">{translate($languageStore, "comments.helper")}</p>

    <form
      on:submit|preventDefault={submitComment}
      class="comment-form"
      aria-label={translate($languageStore, "comments.leaveComment")}
    >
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
      <p>{translate($languageStore, "comments.empty")}</p>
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
  .tag-list {
    list-style: none;
    padding: 0;
    margin: 0 0 1.25rem;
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
  .content {
    line-height: 1.55;
  }
  .content :global(p) {
    margin: 1rem 0;
  }
  .content :global(h2),
  .content :global(h3),
  .content :global(h4) {
    margin: 2rem 0 1rem;
  }
  .content :global([data-excalidraw-src]) {
    height: 460px;
    margin: 1.5rem 0;
    border: 1px solid var(--border, #e5e7eb);
    border-radius: 0.5rem;
    overflow: hidden;
    background: #fff;
  }

  .comments {
    margin-top: 3rem;
    border-top: 1px solid var(--border, #e5e7eb);
    padding-top: 2rem;
  }
  .helper {
    color: var(--text-muted);
    margin-bottom: 1rem;
  }
  .comment-form {
    display: grid;
    gap: 0.75rem;
    margin-bottom: 2rem;
  }
  label {
    display: grid;
    gap: 0.35rem;
    font-weight: 500;
  }
  input,
  textarea {
    width: 100%;
    border: 1px solid var(--input-border, #d1d5db);
    border-radius: 0.4rem;
    padding: 0.55rem 0.7rem;
    font: inherit;
    background: var(--bg-card, #fffdfa);
    color: var(--text, #1c170c);
  }
  button {
    width: fit-content;
    border: none;
    background: var(--btn-bg, #111827);
    color: var(--btn-text, white);
    border-radius: 0.4rem;
    padding: 0.55rem 0.8rem;
    cursor: pointer;
    transition: opacity 0.15s ease;
  }
  button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .error {
    color: var(--error, #b91c1c);
    margin: 0;
  }
  .comment-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 1rem;
  }
  .comment-list li {
    border: 1px solid var(--border, #e5e7eb);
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
  .comment-meta span {
    color: var(--text-muted);
    font-size: 0.85rem;
  }
  .comment-body {
    white-space: pre-wrap;
    margin: 0;
  }
</style>
