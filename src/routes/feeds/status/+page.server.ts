import type { PageServerLoad } from './$types';
import type { D1Database } from '$lib/server/comments';

export const load: PageServerLoad = async ({ platform }) => {
	const db = platform?.env?.DB as D1Database | undefined;

	if (!db) {
		return {
			dbAvailable: false,
			counts: null,
			total: 0
		};
	}

	const counts = await db
		.prepare(
			`SELECT
				COUNT(*) as total,
				SUM(CASE WHEN status = 'healthy' THEN 1 ELSE 0 END) as healthy,
				SUM(CASE WHEN status = 'failing' THEN 1 ELSE 0 END) as failing,
				SUM(CASE WHEN status = 'blocked' THEN 1 ELSE 0 END) as blocked,
				SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
				SUM(CASE WHEN status = 'badge_missing' THEN 1 ELSE 0 END) as badge_missing,
				SUM(CASE WHEN removed_at IS NOT NULL THEN 1 ELSE 0 END) as removed
			 FROM feed_members`
		)
		.first<{
			total: number;
			healthy: number;
			failing: number;
			blocked: number;
			pending: number;
			badge_missing: number;
			removed: number;
		}>();

	return {
		dbAvailable: true,
		counts: counts
			? {
					total: counts.total ?? 0,
					healthy: counts.healthy ?? 0,
					failing: counts.failing ?? 0,
					blocked: counts.blocked ?? 0,
					pending: counts.pending ?? 0,
					badge_missing: counts.badge_missing ?? 0,
					removed: counts.removed ?? 0
				}
			: null,
		total: counts?.total ?? 0
	};
};