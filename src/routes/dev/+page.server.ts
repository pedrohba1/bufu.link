import type { PageServerLoad } from './$types';
import { getArticles } from '$lib/server/articles';
import { resolveRequestLanguage } from '$lib/server/language';

export const load: PageServerLoad = async ({ cookies }) => {
	const lang = resolveRequestLanguage(cookies);
	const articles = getArticles(undefined, lang)
		.filter(({ tags }) => !tags?.includes('thoughts'))
		.map(({ slug, title, date, excerpt, tags }) => ({
		slug,
		title,
		date,
		excerpt,
		tags
	}));
	return { articles };
};
