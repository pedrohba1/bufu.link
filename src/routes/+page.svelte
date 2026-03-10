<script lang="ts" context="module">
  export const prerender = true;
</script>

<script lang="ts">
  import LatestArticles from "$lib/LatestArticles.svelte";
</script>

<div class="mx-auto w-full max-w-4xl px-6 py-12 sm:px-8 lg:px-10">
  <section class="text-center mb-24" aria-labelledby="pond-label">
    <h1 id="pond-label" class="sr-only">Homelab</h1>

    <img
      src="frog_with_frens.svg"
      width="400"
      height="400"
      fetchpriority="high"
      alt="Frog avatar representing the Homelab"
      class="mx-auto mb-10 h-auto w-full max-w-[400px]"
    />

    <h1 class="text-4xl sm:text-5xl leading-tight">
      <span class="fancy">The Pond</span>
    </h1>

    <p class="mt-3 text-base opacity-80">Welcome.</p>
  </section>

  <section class="mx-auto max-w-[35rem] mb-24" aria-label="Introductory note">
    <p class="text-base leading-8 opacity-85">
      This is my own plot of internet land where I cover everything from open
      source software, music, and computer science wizardry to self-hosting
      experiments and whatever else I feel like tinkering with at the time.
    </p>
  </section>

  <section class="mx-auto mt-24 mb-24 max-w-[35rem]">
    <LatestArticles />
  </section>
</div>

<style>
  .fancy {
    font-family: "Georgia", "Times New Roman", serif;
    font-weight: 700;
    display: inline-block;
    letter-spacing: 0.02em;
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
</style>
