import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { getArticle } from '$lib/server/articles';
import { listCommentsByArticle, type CommentRecord } from '$lib/server/comments';

export const load: PageServerLoad = async ({ params, platform, parent }) => {
	const slug = params.slug;
	if (!slug) throw error(400, 'Missing slug');
	const { lang } = await parent();
	const article = await getArticle(slug, lang);
	if (!article) throw error(404, 'Article not found');

	let comments: CommentRecord[] = [];
	if (platform?.env?.DB) {
		try {
			comments = await listCommentsByArticle(platform.env.DB, slug, 500);
		} catch (cause) {
			console.error('Failed to load comments for article', { slug, cause });
		}
	}

	return {
		article: {
			slug: article.slug,
			title: article.title,
			date: article.date,
			excerpt: article.excerpt,
			author: article.author,
			tags: article.tags,
			content: article.html
		},
		comments
	};
};
