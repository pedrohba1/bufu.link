import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { getArticle } from '$lib/server/articles';
import { listCommentsByArticle, type CommentRecord } from '$lib/server/comments';

export const load: PageServerLoad = async ({ params, platform }) => {
	const slug = params.slug;
	if (!slug) throw error(400, 'Missing slug');
	const article = await getArticle(slug);
	if (!article) throw error(404, 'Article not found');

	let comments: CommentRecord[] = [];
	if (platform?.env?.COMMENTS_DB) {
		comments = await listCommentsByArticle(platform.env.COMMENTS_DB, slug, 500);
	}

	return {
		article: {
			slug: article.slug,
			title: article.title,
			date: article.date,
			excerpt: article.excerpt,
			author: article.author,
			content: article.html
		},
		comments
	};
};
