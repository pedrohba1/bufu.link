import type { PageServerLoad } from './$types';
import { getArticles } from '$lib/server/articles';

export const load: PageServerLoad = async ({ parent }) => {
	const { lang } = await parent();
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
