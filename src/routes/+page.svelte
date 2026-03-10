<script lang="ts">
  import LatestArticles from "$lib/LatestArticles.svelte";
</script>

<main class="">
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

  <section aria-label="Introductory note">
    <p>This is my own piece of internet land.</p>

    <p class="auto">
      I cover many topics of interest in this website, in no particular order.
      Such as: open source software, music, computer science wizardry, actual
      wizardry, self-hosting experiments, and whatever else I feel like
      tinkering with at the time.
    </p>
  </section>

  <LatestArticles />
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

  @media (max-width: 480px) {
    .page-layout > section {
      padding: 2rem 1rem;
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
