import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import { createHighlighter, createCssVariablesTheme } from 'shiki';

// Code blocks are highlighted with CSS variables so each site (main vs /dev)
// can style them with its own color scheme. The actual palette is defined in
// the root layout (gruvbox) and the dev layout (github-dark).
const cssVariablesTheme = createCssVariablesTheme();

let hl = null;

async function getHighlighter() {
	if (!hl) {
		hl = await createHighlighter({
			themes: [cssVariablesTheme],
			langs: ['rust', 'javascript', 'typescript', 'html', 'css', 'json', 'markdown', 'yaml', 'python', 'bash']
		});
	}
	return hl;
}

/** @type {import('@sveltejs/kit').Config} */
const config = {
	extensions: ['.svelte', '.md'],
	preprocess: [
		mdsvex({
			extensions: ['.md'],
			highlight: {
				highlighter: async (code, lang = 'text') => {
					const h = await getHighlighter();
					let actualLang = lang;
					if (lang === 'rs') actualLang = 'rust';
					const html = h.codeToHtml(code, {
						lang: actualLang,
						theme: 'css-variables'
					});
					return '{@html `' + html.replace(/`/g, '\\u0060') + '`}';
				}
			}
		}),
		vitePreprocess()
	],

	kit: {
	adapter: adapter(),
		alias: {
			'@src': './src'
		}
	}
};

export default config;
