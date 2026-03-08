<script lang="ts">
  import { onMount } from "svelte";

	type Article = {
		slug: string;
		title: string;
    date: string;
    excerpt?: string;
  };

	let articles: Article[] = [];
  let loading = true;

  onMount(async () => {
    try {
      const res = await fetch("/api/articles?limit=5");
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

<div class="hero">
  <h1 class="sr-only">Homelab</h1>

  <img
    src="frog_with_frens.svg"
    width="400"
    alt="Frog avatar representing the Homelab"
  />

  <h1>Welcome to the pond</h1>

  <p>This is my own piece of internet land.</p>

  <p class="auto">
    I cover many topics of interest in this website, in no particular order.
    Such as: open source software, music, computer science wizardry, actual
    wizardry, self-hosting experiments, and whatever else I feel like tinkering
    with at the time.
  </p>
</div>

<section class="feed" aria-label="Latest articles">
  <h2>Latest articles</h2>
  {#if loading}
    <p>Loading latest articles…</p>
  {:else if articles.length === 0}
    <p>No articles yet. Check back soon.</p>
  {:else}
    <ul>
      {#each articles as a}
        <li>
          <a href={`/articles/${a.slug}`}>{a.title}</a>
          {#if a.date}
            <span class="date">{new Date(a.date).toLocaleDateString()}</span>
          {/if}
          {#if a.excerpt}
            <p class="excerpt">{a.excerpt}</p>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .hero {
    text-align: center;
    padding: 4rem 1rem 3rem;
  }
  .hero p {
    font-size: 1.1rem;
    max-width: 600px;
    margin: 0.5rem auto 0;
    line-height: 1.6;
    opacity: 0.85;
  }

  /* Accessible-only h1 */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    border: 0;
  }

  /* Light theme overrides live in the root layout */
</style>
