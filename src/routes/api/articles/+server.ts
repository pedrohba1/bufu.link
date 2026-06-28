import type { RequestHandler } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import { getArticles } from '$lib/server/articles';

export const GET: RequestHandler = async ({ url }) => {
	const limitParam = url.searchParams.get('limit');
	const parsedLimit = limitParam ? Number.parseInt(limitParam, 10) : undefined;
	const limit = typeof parsedLimit === 'number' && !Number.isNaN(parsedLimit) ? parsedLimit : undefined;
	const languageParam = url.searchParams.get('language') ?? undefined;
	const tagParam = url.searchParams.get('tag') ?? undefined;
	const articles = getArticles(limit, languageParam, tagParam);
	return json(articles);
};
