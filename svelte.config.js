import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import { createHighlighter, createCssVariablesTheme } from 'shiki';
import katex from 'katex';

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

// mdsvex 0.12.x bundles an ancient remark stack (remark-parse 8, no micromark),
// so remark-math cannot work, and its markdown parser strips `{}` braces out of
// LaTeX (e.g. \boxed{238} -> \boxed238). To render math reliably we therefore
// convert `$...$` / `$$...$$` to KaTeX HTML BEFORE mdsvex parses the markdown,
// so the LaTeX never reaches the markdown parser.
function renderMathInMarkdown(content) {
	// Display math first, so `$$` is not split up by the inline rule.
	content = content.replace(/\$\$([\s\S]+?)\$\$/g, (_match, tex) =>
		katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false })
	);
	// Inline math `$...$`.
	content = content.replace(/\$([^$\n]+?)\$/g, (_match, tex) =>
		katex.renderToString(tex, { throwOnError: false })
	);
	return content;
}

const mathPreprocess = {
	markup({ content, filename }) {
		if (filename && filename.endsWith('.md')) {
			return { code: renderMathInMarkdown(content) };
		}
	}
};

/** @type {import('@sveltejs/kit').Config} */
const config = {
	extensions: ['.svelte', '.md'],
	preprocess: [
		mathPreprocess,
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
