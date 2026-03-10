<script lang="ts">
  import LatestArticles from "$lib/LatestArticles.svelte";
</script>

<main
  class="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-6 py-10 sm:px-8 lg:px-10"
>
  <section
    class="flex flex-col items-center border-b border-black/10 pb-16 pt-6 text-center dark:border-white/10"
    aria-labelledby="pond-label"
  >
    <h1 id="pond-label" class="sr-only">Homelab</h1>

    <img
      src="frog_with_frens.svg"
      width="400"
      fetchpriority="high"
      alt="Frog avatar representing the Homelab"
      class="mb-6 h-auto w-full max-w-[400px]"
    />

    <h1 class="mb-3 text-4xl leading-none sm:text-5xl">
      <span class="fancy">The Pond</span>
    </h1>

    <p class="max-w-xl text-base leading-7 opacity-80 sm:text-lg">Welcome!</p>
  </section>

  <section
    aria-label="Introductory note"
    class="border-b border-black/10 py-14 dark:border-white/10"
  >
    <div class="mx-auto max-w-2xl space-y-6 text-center sm:text-left">
      <p class="text-lg leading-8">This is my own piece of internet land.</p>

      <p class="text-base leading-8 opacity-85 sm:text-lg">
        I cover many topics of interest in this website, in no particular order.
        Such as: open source software, music, computer science wizardry, actual
        wizardry, self-hosting experiments, and whatever else I feel like
        tinkering with at the time.
      </p>
    </div>
  </section>

  <section class="py-14">
    <LatestArticles />
  </section>
</main>

<style>
  @import url("https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&display=swap");

  .fancy {
    font-family: "Times New Roman", "Cinzel Decorative", "Cinzel",
      "Cormorant Garamond", serif;
    font-weight: 700;
    display: inline-block;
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
