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

<main class="page-layout">
  <section class="hero-visual" aria-labelledby="pond-label">
    <h1 id="pond-label" class="sr-only">Homelab</h1>

    <img
      src="frog_with_frens.svg"
      width="400"
      fetchpriority="high"
      alt="Frog avatar representing the Homelab"
    />

    <h1>
      <span class="fancy"> The Pond</span>
    </h1>
    <p>Welcome!</p>
  </section>

  <section class="hero-copy" aria-label="Introductory note">
    <p>This is my own piece of internet land.</p>

    <p class="auto">
      I cover many topics of interest in this website, in no particular order.
      Such as: open source software, music, computer science wizardry, actual
      wizardry, self-hosting experiments, and whatever else I feel like
      tinkering with at the time.
    </p>
  </section>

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
              <span class="date">
                {new Date(a.date).toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </span>
            {/if}
            {#if a.excerpt}
              <p class="excerpt">{a.excerpt}</p>
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
  </section>
</main>

<style>
  @import url("https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&display=swap");

  .page-layout {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .page-layout > section {
    flex: 1 1 0;
    padding: clamp(2.5rem, 3.5vw, 4rem) 1rem;
    min-height: 0;
  }

  .hero-visual {
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    justify-content: center;
    align-items: center;
  }

  .hero-visual h1 {
    font-size: clamp(2.3rem, 3vw, 3.9rem);
    margin: 1rem 0 0.5rem;
    line-height: 1.1;
  }

  .hero-visual h1 .fancy {
    font-family: "Times New Roman", "Cinzel Decorative", "Cinzel",
      "Cormorant Garamond", serif;
    font-size: 1.25em;
    font-weight: 700;
    display: inline-block;
  }

  .hero-visual p {
    font-size: 1.1rem;
    max-width: 540px;
    margin: 0;
    line-height: 1.6;
    opacity: 0.9;
  }

  .hero-copy {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 1rem;
    text-align: center;
  }

  .hero-copy p {
    font-size: 1.1rem;
    max-width: 640px;
    line-height: 1.6;
    margin: 0;
    opacity: 0.85;
  }

  /* Feed styles */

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
    font-size: clamp(1.6rem, 2vw, 2rem);
    font-weight: 600;
    letter-spacing: 0.01em;
    margin: 0;
    width: min(720px, 100%);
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
    .page-layout > section {
      padding: 2rem 1rem;
    }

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
