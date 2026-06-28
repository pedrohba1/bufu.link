import type { PageServerLoad } from './$types';
import { getArticles } from '$lib/server/articles';

export const load: PageServerLoad = async () => {
	const articles = getArticles(undefined, undefined, 'thoughts');
	return {
		articles: articles.map(({ slug, title, date, excerpt, language, tags }) => ({
			slug,
			title,
			date,
			excerpt,
			language,
			tags
		}))
	};
};