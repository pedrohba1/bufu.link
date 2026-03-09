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

  .feed {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
    padding: 3rem 1rem 4rem;
    color: inherit;
  }

  .feed h2 {
    text-align: center;
    font-size: clamp(2rem, 2.3vw, 2.5rem);
    letter-spacing: 0.04em;
    margin: 0;
  }

  .feed ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 1rem;
    width: min(640px, 100%);
  }

  .feed li {
    background: #fffdf5;
    border-radius: 18px;
    padding: 1.5rem;
    border: 1px solid rgba(0, 0, 0, 0.08);
    box-shadow: 0 20px 45px rgba(15, 11, 5, 0.08);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }

  .feed li:hover {
    transform: scale(1.01);
    box-shadow: 0 30px 60px rgba(15, 11, 5, 0.15);
  }

  .feed li a {
    font-size: 1.35rem;
    color: var(--link);
    font-weight: 600;
    letter-spacing: 0.01em;
  }

  .feed .date {
    display: block;
    font-size: 0.95rem;
    opacity: 0.7;
    margin-top: 0.25rem;
  }

  .feed .excerpt {
    margin: 0.85rem 0 0;
    line-height: 1.6;
    color: rgba(28, 23, 12, 0.8);
  }

  @media (max-width: 480px) {
    .feed li {
      padding: 1.2rem;
    }

    .feed li a {
      font-size: 1.2rem;
    }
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
