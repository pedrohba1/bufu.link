import type { PageServerLoad } from './$types';
import { getArticles } from '$lib/server/articles';

export const load: PageServerLoad = async ({ parent }) => {
	const { lang } = await parent();
	const articles = getArticles(undefined, lang, 'thoughts');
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