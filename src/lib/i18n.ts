const LANGUAGE_ALIASES: Record<string, string> = {
  en: "en",
  english: "en",
  pt: "pt",
  portuguese: "pt"
};

/** Languages this site currently surfaces articles for. */
export const SUPPORTED_LANGUAGES = ["pt", "en"];

/** Cookie used to persist the user's language across SSR requests (shared by / and /dev). */
export const LANGUAGE_COOKIE_NAME = "preferred-language";

export type Language = "en" | "pt";

const stripLocaleSuffix = (value: string) => value.split(/[-_]/)[0];

export const normalizeLanguage = (value?: string) => {
  if (!value) return undefined;
  const normalized = value.trim().toLowerCase();
  const base = stripLocaleSuffix(normalized);
  if (LANGUAGE_ALIASES[base]) return LANGUAGE_ALIASES[base];
  if (SUPPORTED_LANGUAGES.includes(base)) return base;
  return undefined;
};

export const detectPreferredLanguage = () => {
  if (typeof navigator === "undefined") return "en";
  const locale =
    (Array.isArray(navigator.languages) && navigator.languages[0]) ??
    navigator.language ??
    "en";
  return normalizeLanguage(locale) ?? "en";
};

/**
 * UI message catalog. Keys are shared between English and Portuguese; the `pt`
 * object is typed as `Record<MessageKey, string>` so the compiler fails if a
 * Portuguese translation is missing or a key drifts out of sync.
 *
 * Article content (titles, excerpts, dates, authors, body prose) is NOT part of
 * this catalog on purpose — only site chrome/UI text is localized.
 */
const en = {
  "nav.notebook": "Notebook",
  "nav.thoughts": "Thoughts",
  "nav.about": "About",

  "aria.home": "Home",
  "aria.mainNavigation": "Main navigation",
  "aria.languageMenu": "Language menu",
  "aria.settings": "Settings",

  "theme.switchToLight": "Switch to light mode",
  "theme.switchToDark": "Switch to dark mode",
  "theme.light": "Light mode",
  "theme.dark": "Dark mode",

  "home.title": "The Pond",
  "site.title": "The Pond · Homelab of curious tinkering",
  "home.welcome": "Welcome.",
  "home.intro":
    "This is my own plot of internet land where I cover everything from open source software, music, and computer science wizardry to self-hosting experiments and whatever else I feel like tinkering with at the time.",
  "home.rss": "RSS Feed",
  "home.frogAlt": "Frog avatar representing the Homelab",

  "latest.title": "Latest articles",
  "latest.loading": "Loading latest articles…",
  "latest.empty": "No articles yet. Check back soon.",

  "footer.frog": "The frog does not wash it's own feet",
  "footer.an": "An",

  "notebook.title": "Notebook",
  "notebook.intro":
    'This is my own notebook, where I take notes on technical stuff that are in the making. It is mostly on things related to computers. Skip to "thoughts" if you are here for the esoterical random yapping.',
  "notebook.wizardry": "All Computer wizzardry",
  "notebook.wizardryDesc":
    "These are articles that I wrote about computers doing stuff. Some of them crazy, most of them completely normal. There are practical and technical things here often.",
  "notebook.wizardryLoading": "Loading all computer wizzardry…",
  "notebook.noTech": "No tech articles yet.",
  "notebook.mmoltrpgDesc":
    "These are sequences of articles about an ongoing project I'm creating, called mmoltRPG. It is basically an harness & LLM benchmark, roughly speaking, but a fun one where they have so solve a complex problem in a game scene.",
  "notebook.mmoltrpgLoading": "Loading MMOLTRPG articles…",
  "notebook.noMmoltrpg": "No MMOLTRPG articles yet.",

  "thoughts.title": "Thoughts",
  "thoughts.loading": "Loading…",
  "thoughts.empty": "No thoughts yet.",

  "tag.title": "Articles tagged {tag}",
  "tag.empty": "No articles with this tag yet.",
  "tag.prev": "Previous",
  "tag.next": "Next",
  "tag.pageOf": "Page {page} of {total}",

  "about.title": "About",
  "about.comingSoon": "Coming soon.",

  "dev.about": "About",
  "dev.aboutIntro":
    "I'm a software engineer who enjoys building things and tinkering with ideas. Also more recently, breaking stuff open through offensive strategies. I worked previously on ",
  "dev.aboutPortfolio":
    "You can check my portfolio with my relevant projects and work experience ",
  "dev.here": "here",
  "dev.writing": "Writing",
  "dev.portfolio": "Portfolio",

  "portfolio.title": "Portfolio",
  "portfolio.projects": "Projects",
  "portfolio.resume": "Resume",
  "portfolio.resumeLanguage": "Resume language",
  "portfolio.resumePdf": "Resume PDF",
  "portfolio.liveSite": "{name} live site",
  "portfolio.screenshot": "{name} screenshot",

  "project.sscs":
    "The Self-Sovereign Camera System: open-source, distributed camera surveillance with facial and human detection.",
  "project.mmoltrpg": "An MMO RPG that is actually all bots playing.",
  "project.evair":
    "NFS-e (electronic service invoice) issuer: a LangGraph agent with a Svelte chat UI.",
  "project.akiwiki":
    "A Wikipedia-race game: reach a random target article from a random start by clicking links. SvelteKit + Cloudflare D1.",
  "project.bufu": "My own web portal — this site.",
  "project.tproxy": "A proxy for a network of LLMs.",
  "project.selfhosted":
    "Plug-and-play Nix configurations for self-hosting storage, media streaming, backups, and more.",

  "comments.title": "Comments",
  "comments.helper": "Max 10 comments/hour per IP. Email is optional.",
  "comments.name": "Name",
  "comments.email": "Email (optional)",
  "comments.body": "Comment",
  "comments.anonymous": "Anonymous",
  "comments.posting": "Posting…",
  "comments.post": "Post comment",
  "comments.empty": "No comments yet.",
  "comments.by": "by",
  "comments.leaveComment": "Leave a comment",
  "comments.section": "Comments section",
  "comments.failedRefresh": "Comment posted, but failed to refresh the list.",
  "comments.failedSubmit": "Failed to submit comment ({status}).",
  "comments.unknownError": "Unknown error.",
} as const;

export type MessageKey = keyof typeof en;

const pt: Record<MessageKey, string> = {
  "nav.notebook": "Caderno",
  "nav.thoughts": "Pensamentos",
  "nav.about": "Sobre",

  "aria.home": "Início",
  "aria.mainNavigation": "Navegação principal",
  "aria.languageMenu": "Menu de idioma",
  "aria.settings": "Configurações",

  "theme.switchToLight": "Mudar para o modo claro",
  "theme.switchToDark": "Mudar para o modo escuro",
  "theme.light": "Modo claro",
  "theme.dark": "Modo escuro",

  "home.title": "A Lagoa",
  "site.title": "The Pond · Homelab de experimentos curiosos",
  "home.welcome": "Bem-vindo.",
  "home.intro":
    "Essa é minha propriedade na internet onde eu cubro de tudo: computarias, pensamentos aleatórios, opiniões, experimentos, e o que mais eu tiver vontade de fuçar na hora",
  "home.rss": "Feed RSS",
  "home.frogAlt": "Avatar de sapo representando o Homelab",

  "latest.title": "Últimos artigos",
  "latest.loading": "Carregando os últimos artigos…",
  "latest.empty": "Ainda não há artigos. Volte em breve.",

  "footer.frog": "O sapo não lava os próprios pés",
  "footer.an": "Um",

  "notebook.title": "Caderno",
  "notebook.intro":
    'Este é o meu próprio diário, onde anoto coisas técnicas que estão ocorrendo. É principalmente sobre computadores. Vai direto para "pensamentos" se você veio aqui para as divagações aleatórias e esotéricas.',
  "notebook.wizardry": "Toda a magia dos computadores",
  "notebook.wizardryDesc":
    "Estes são artigos que escrevi sobre computadores fazendo coisas. Alguns malucos, a maioria completamente normal. Muitas vezes há coisas práticas e técnicas por aqui.",
  "notebook.wizardryLoading": "Carregando toda a magia dos computadores…",
  "notebook.noTech": "Ainda não há artigos técnicos.",
  "notebook.mmoltrpgDesc":
    "Estas são sequências de artigos sobre um projeto em andamento que estou criando, chamado mmoltRPG. É basicamente um harness e benchmark de LLMs, grosso modo, mas divertido, onde eles precisam resolver um problema complexo em uma cena de jogo.",
  "notebook.mmoltrpgLoading": "Carregando artigos de MMOLTRPG…",
  "notebook.noMmoltrpg": "Ainda não há artigos de MMOLTRPG.",

  "thoughts.title": "Pensamentos",
  "thoughts.loading": "Carregando…",
  "thoughts.empty": "Ainda não há pensamentos.",

  "tag.title": "Artigos com a tag {tag}",
  "tag.empty": "Ainda não há artigos com esta tag.",
  "tag.prev": "Anterior",
  "tag.next": "Próxima",
  "tag.pageOf": "Página {page} de {total}",

  "about.title": "Sobre",
  "about.comingSoon": "Em breve.",

  "dev.about": "Sobre",
  "dev.aboutIntro":
    "Sou engenheiro de software e gosto de construir coisas e mexer com ideias. Mais recentemente também, de abrir coisas usando estratégias ofensivas. Já trabalhei no ",
  "dev.aboutPortfolio":
    "Você pode conferir meu portfólio com meus projetos relevantes e minha experiência de trabalho ",
  "dev.here": "aqui",
  "dev.writing": "Escritos",
  "dev.portfolio": "Portfólio",

  "portfolio.title": "Portfólio",
  "portfolio.projects": "Projetos",
  "portfolio.resume": "Currículo",
  "portfolio.resumeLanguage": "Idioma do currículo",
  "portfolio.resumePdf": "Currículo em PDF",
  "portfolio.liveSite": "site ao vivo de {name}",
  "portfolio.screenshot": "captura de tela de {name}",

  "project.sscs":
    "O Self-Sovereign Camera System: vigilância por câmera distribuída e de código aberto, com detecção facial e humana.",
  "project.mmoltrpg": "Um MMO RPG onde, na verdade, todos os jogadores são bots.",
  "project.evair":
    "Emissor de NFS-e (nota fiscal de serviço eletrônica): um agente LangGraph com interface de chat em Svelte.",
  "project.akiwiki":
    "Um jogo de corrida na Wikipédia: chegue a um artigo-alvo aleatório a partir de um início aleatório clicando em links. SvelteKit + Cloudflare D1.",
  "project.bufu": "Meu próprio portal na web — este site.",
  "project.tproxy": "Um proxy para uma rede de LLMs.",
  "project.selfhosted":
    "Configurações Nix plug-and-play para self-hosting de armazenamento, streaming de mídia, backups e mais.",

  "comments.title": "Comentários",
  "comments.helper": "Máx. 10 comentários/hora por IP. E-mail é opcional.",
  "comments.name": "Nome",
  "comments.email": "E-mail (opcional)",
  "comments.body": "Comentário",
  "comments.anonymous": "Anônimo",
  "comments.posting": "Publicando…",
  "comments.post": "Publicar comentário",
  "comments.empty": "Ainda não há comentários.",
  "comments.by": "por",
  "comments.leaveComment": "Deixe um comentário",
  "comments.section": "Seção de comentários",
  "comments.failedRefresh": "Comentário publicado, mas falhou ao atualizar a lista.",
  "comments.failedSubmit": "Falha ao enviar o comentário ({status}).",
  "comments.unknownError": "Erro desconhecido.",
};

const MESSAGES: Record<Language, Record<MessageKey, string>> = { en, pt };

export const translate = (
  language: string | undefined,
  key: MessageKey,
  vars?: Record<string, string | number>
): string => {
  const lang = (normalizeLanguage(language) ?? "en") as Language;
  let text = MESSAGES[lang][key] ?? MESSAGES.en[key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.split(`{${name}}`).join(String(value));
    }
  }
  return text;
};
