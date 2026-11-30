import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { getArticle } from '$lib/server/articles';
import { resolveRequestLanguage } from '$lib/server/language';
import { listCommentsByArticle, type CommentRecord } from '$lib/server/comments';

export const load: PageServerLoad = async ({ params, platform, cookies }) => {
	const slug = params.slug;
	if (!slug) throw error(400, 'Missing slug');
	const lang = resolveRequestLanguage(cookies);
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
			image: article.image,
			content: article.html
		},
		comments
	};
};
