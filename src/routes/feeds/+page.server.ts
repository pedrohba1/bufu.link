import type { PageServerLoad } from './$types';
import type { FeedMember } from '$lib/server/feeds/types';
import type { D1Database } from '$lib/server/comments';
import { getArticles } from '$lib/server/articles';

export const load: PageServerLoad = async ({ platform }) => {
	const republished = getArticles()
		.filter((article) => Boolean(article.sourceUrl) || Boolean(article.sourceTitle))
		.map(({ slug, title, date, excerpt, author, language, tags, sourceUrl, sourceTitle }) => ({
			slug,
			title,
			date,
			excerpt,
			author,
			language,
			tags,
			sourceUrl,
			sourceTitle
		}));

	const db = platform?.env?.DB as D1Database | undefined;

	if (!db) {
		return {
			members: [],
			total: 0,
			dbAvailable: false,
			republished
		};
	}

	const membersResult = await db
		.prepare(
			`SELECT * FROM feed_members
			 WHERE removed_at IS NULL
			 ORDER BY datetime(added_at) DESC`
		)
		.all<FeedMember>();

	const countResult = await db
		.prepare(
			`SELECT
				COUNT(*) as total,
				SUM(CASE WHEN status = 'healthy' THEN 1 ELSE 0 END) as healthy,
				SUM(CASE WHEN status = 'failing' THEN 1 ELSE 0 END) as failing,
				SUM(CASE WHEN status = 'blocked' THEN 1 ELSE 0 END) as blocked,
				SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
				SUM(CASE WHEN status = 'badge_missing' THEN 1 ELSE 0 END) as badge_missing
			 FROM feed_members WHERE removed_at IS NULL`
		)
		.first<{
			total: number;
			healthy: number;
			failing: number;
			blocked: number;
			pending: number;
			badge_missing: number;
		}>();

	return {
		members: membersResult.results ?? [],
		total: countResult?.total ?? 0,
		counts: {
			healthy: countResult?.healthy ?? 0,
			failing: countResult?.failing ?? 0,
			blocked: countResult?.blocked ?? 0,
			pending: countResult?.pending ?? 0,
			badge_missing: countResult?.badge_missing ?? 0
		},
		dbAvailable: true,
		republished
	};
};