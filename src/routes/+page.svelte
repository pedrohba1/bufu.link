<script lang="ts">
  import LatestArticles from "$lib/LatestArticles.svelte";
</script>

<main
  class="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-6 py-10 sm:px-8 lg:px-10"
>
  <section
    class="flex flex-col items-center pb-16 pt-6 text-center dark:border-white/10"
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

    <div class="flex w-full flex-col items-center gap-1 text-center">
      <h1 class="text-4xl leading-tight">
        <span class="fancy">The Pond</span>
      </h1>
    </div>
  </section>

  <section aria-label="Introductory note" class="py-14 mb-5">
    <div
      class="mx-auto flex w-full max-w-[35rem] flex-col items-center gap-6 text-center"
    >
      <p class="text-base leading-6">Welcome.</p>
      <p class="text-base leading-8 opacity-85">
        This is my own plot of internet land where I cover everything from open
        source software, music, and computer science wizardry to self-hosting
        experiments and whatever else I feel like tinkering with at the time.
      </p>
    </div>
  </section>

  <div class="my-14">
    <LatestArticles />
  </div>
</main>

<style>
  @import url("https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&display=swap");

  .fancy {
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
