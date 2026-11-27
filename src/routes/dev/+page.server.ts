import type { PageServerLoad } from './$types';
import { getArticles } from '$lib/server/articles';

export const load: PageServerLoad = async () => {
	const articles = getArticles()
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
