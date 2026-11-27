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

  interface Project {
    name: string;
    description: string;
    url: string;
    live?: string;
    image?: string;
  }

  const PROJECTS: Project[] = [
    {
      name: "SSCS",
      description:
        "The Self-Sovereign Camera System: open-source, distributed camera surveillance with facial and human detection.",
      url: "https://github.com/pedrohba1/SSCS",
      image: "/projects/sscs.png",
    },
    {
      name: "mmoltrpg",
      description: "An MMO RPG that is actually all bots playing.",
      url: "https://github.com/pedrohba1/mmoltrpg",
      live: "https://mmoltrpg.com",
    },
    {
      name: "evair",
      description:
        "NFS-e (electronic service invoice) issuer: a LangGraph agent with a Svelte chat UI.",
      url: "https://github.com/pedrohba1/evair",
    },
    {
      name: "akiwiki",
      description:
        "A Wikipedia-race game: reach a random target article from a random start by clicking links. SvelteKit + Cloudflare D1.",
      url: "https://github.com/pedrohba1/akiwiki",
    },
    {
      name: "bufu.link",
      description: "My own web portal — this site.",
      url: "https://github.com/pedrohba1/bufu.link",
      live: "https://bufu.link",
    },
    {
      name: "tproxy",
      description: "A proxy for a network of LLMs.",
      url: "https://github.com/pedrohba1/tproxy",
    },
    {
      name: "selfhosted",
      description:
        "Plug-and-play Nix configurations for self-hosting storage, media streaming, backups, and more.",
      url: "https://github.com/pedrohba1/selfhosted",
    },
  ];
</script>

<section class="portfolio" aria-label="Portfolio">
  <h2 class="portfolio-heading">Portfolio</h2>

  <section class="projects-section" aria-label="Projects">
    <details class="collapsible" open>
      <summary class="collapsible-summary">
        <span>Projects</span>
        <svg
          class="collapsible-chevron"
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

      <div class="projects-grid">
        {#each PROJECTS as project (project.name)}
          <div class="project-card">
            {#if project.live}
              <iframe
                class="project-frame"
                src={project.live}
                title="{project.name} live site"
                loading="lazy"
              ></iframe>
            {:else if project.image}
              <img
                class="project-image"
                src={project.image}
                alt="{project.name} screenshot"
                loading="lazy"
              />
            {/if}
            <a
              class="project-name"
              href={project.live ?? project.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {project.name}
            </a>
            <span class="project-desc">{project.description}</span>
            {#if project.live}
              <a
                class="project-source"
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            {/if}
          </div>
        {/each}
      </div>
    </details>
  </section>

  <section class="resume-section" aria-label="Resume">
    <details class="collapsible">
      <summary class="collapsible-summary">
        <span>Resume</span>
        <svg
          class="collapsible-chevron"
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
    margin: 0 0 1rem;
    font-size: 0.8125rem;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--fg-muted);
  }

  .projects-section,
  .resume-section {
    margin-top: 1.5rem;
  }

  .collapsible-summary {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0;
    font-size: 1.2rem;
    font-weight: 700;
    color: var(--fg);
    cursor: pointer;
    list-style: none;
    user-select: none;
  }

  .collapsible-summary:hover {
    color: var(--fg-muted);
  }

  .collapsible-chevron {
    flex-shrink: 0;
    color: var(--fg-muted);
    transition: transform 0.2s ease;
  }

  .collapsible[open] .collapsible-chevron {
    transform: rotate(180deg);
  }

  .projects-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.9rem;
    margin-top: 0.75rem;
  }

  .project-card {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    padding: 1rem;
    border: 1px solid var(--dev-border);
    border-radius: 0.6rem;
    color: var(--fg);
  }

  .project-image {
    width: 100%;
    height: auto;
    display: block;
    margin-bottom: 0.4rem;
    border-radius: 0.4rem;
  }

  .project-frame {
    width: 100%;
    height: 260px;
    display: block;
    margin-bottom: 0.4rem;
    border: 1px solid var(--dev-border);
    border-radius: 0.4rem;
    background: var(--dev-bg);
  }

  .project-name {
    font-size: 1rem;
    font-weight: 700;
    color: var(--fg);
    text-decoration: none;
  }

  .project-name:hover {
    color: var(--fg-muted);
    text-decoration: underline;
  }

  .project-source {
    align-self: flex-start;
    font-size: 0.8rem;
    color: var(--fg-muted);
    text-decoration: none;
  }

  .project-source:hover {
    color: var(--fg);
    text-decoration: underline;
  }

  .project-desc {
    font-size: 0.85rem;
    line-height: 1.55;
    color: var(--fg-muted);
  }

  .resume-body {
    margin-top: 0.75rem;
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
