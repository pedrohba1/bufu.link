import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import { createHighlighter } from 'shiki';

let hl = null;

async function getHighlighter() {
	if (!hl) {
		hl = await createHighlighter({
			themes: ['gruvbox-dark-medium'],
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
						theme: 'gruvbox-dark-medium'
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
