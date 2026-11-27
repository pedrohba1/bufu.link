<script lang="ts">
  import { languageStore } from "$lib/stores/language";

  const RESUMES = {
    en: { label: "English", url: "/resume-en.pdf" },
    pt: { label: "Português", url: "/resume-pt.pdf" },
  } as const;

  type ResumeLang = keyof typeof RESUMES;

  let active = $state<ResumeLang>($languageStore === "pt" ? "pt" : "en");

  const select = (lang: ResumeLang) => {
    active = lang;
  };

  const resume = $derived(RESUMES[active]);
</script>

<section class="portfolio" aria-label="Portfolio">
  <h2 class="portfolio-heading">Portfolio</h2>
  <div class="portfolio-prose">
    <p>My relevant projects and work experience will live here.</p>
  </div>

  <section class="resume-section" aria-label="Resume">
    <details class="resume-collapsible">
      <summary class="resume-summary">
        <span>Resume</span>
        <svg
          class="resume-chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          width="16"
          height="16"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </summary>

      <div class="resume-body">
        <div class="resume-tabs" role="tablist" aria-label="Resume language">
          {#each Object.keys(RESUMES) as lang}
            <button
              type="button"
              class="resume-tab"
              class:active={active === lang}
              role="tab"
              aria-selected={active === lang}
              onclick={() => select(lang as ResumeLang)}
            >
              {RESUMES[lang as ResumeLang].label}
            </button>
          {/each}
        </div>

        <iframe
          class="resume-frame"
          src={resume.url}
          title="Resume PDF"
          loading="lazy"
        ></iframe>
      </div>
    </details>
  </section>
</section>

<style>
  .portfolio {
    margin-top: 1rem;
  }

  .portfolio-heading {
    margin: 0 0 0.75rem;
    font-size: 0.8125rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--fg-muted);
  }

  .portfolio-prose {
    font-size: 1rem;
    line-height: 1.7;
    color: var(--fg);
  }

  .portfolio-prose p {
    margin: 0;
  }

  .resume-section {
    margin-top: 2.5rem;
  }

  .resume-collapsible {
    border: 1px solid var(--dev-border);
    border-radius: 0.6rem;
  }

  .resume-summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.75rem 1rem;
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--fg);
    cursor: pointer;
    list-style: none;
    user-select: none;
  }

  .resume-summary:hover {
    color: var(--fg-muted);
  }

  .resume-chevron {
    flex-shrink: 0;
    color: var(--fg-muted);
    transition: transform 0.2s ease;
  }

  .resume-collapsible[open] .resume-chevron {
    transform: rotate(180deg);
  }

  .resume-body {
    padding: 0 1rem 1rem;
    border-top: 1px solid var(--dev-border);
    padding-top: 1rem;
  }

  .resume-tabs {
    display: inline-flex;
    gap: 0.25rem;
    padding: 0.25rem;
    margin-bottom: 1rem;
    border: 1px solid var(--dev-border);
    border-radius: 0.6rem;
  }

  .resume-tab {
    border: none;
    background: transparent;
    color: var(--fg-muted);
    font-family: inherit;
    font-size: 0.85rem;
    font-weight: 600;
    padding: 0.4rem 0.9rem;
    border-radius: 0.45rem;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
  }

  .resume-tab:hover {
    color: var(--fg);
  }

  .resume-tab.active {
    background: var(--fg);
    color: var(--dev-bg);
  }

  .resume-frame {
    width: 100%;
    height: 72vh;
    min-height: 480px;
    border: 1px solid var(--dev-border);
    border-radius: 0.4rem;
    background: #fff;
  }
</style>
