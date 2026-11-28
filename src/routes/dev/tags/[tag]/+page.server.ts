import type { PageServerLoad } from './$types';
import { getArticles } from '$lib/server/articles';
import { resolveRequestLanguage } from '$lib/server/language';

const PAGE_SIZE = 10;

export const load: PageServerLoad = async ({ params, url, cookies }) => {
	const tag = params.tag ?? '';
	const lang = resolveRequestLanguage(cookies);
	const all = getArticles(undefined, lang, tag).filter(
		({ tags }) => !tags?.includes('thoughts')
	);

	const total = all.length;
	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

	const rawPage = Number.parseInt(url.searchParams.get('page') ?? '1', 10);
	const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
	const offset = (page - 1) * PAGE_SIZE;

	const articles = all
		.slice(offset, offset + PAGE_SIZE)
		.map(({ slug, title, date, excerpt, tags }) => ({ slug, title, date, excerpt, tags }));

	return { tag, articles, page, totalPages, total };
};
