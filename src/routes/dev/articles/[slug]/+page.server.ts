import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { getArticle } from '$lib/server/articles';

export const load: PageServerLoad = async ({ params }) => {
	const slug = params.slug;
	if (!slug) throw error(400, 'Missing slug');
	const article = await getArticle(slug);
	if (!article) throw error(404, 'Article not found');

	return {
		article: {
			slug: article.slug,
			title: article.title,
			date: article.date,
			excerpt: article.excerpt,
			author: article.author,
			content: article.html
		}
	};
};
