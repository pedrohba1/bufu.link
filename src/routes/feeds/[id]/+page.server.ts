import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import type { FeedMember, FeedCheck } from '$lib/server/feeds/types';
import type { D1Database } from '$lib/server/comments';

export const load: PageServerLoad = async ({ params, platform }) => {
	const db = platform?.env?.DB as D1Database | undefined;
	if (!db) {
		throw error(503, 'Database not configured');
	}

	const id = parseInt(params.id!, 10);
	if (isNaN(id)) {
		throw error(400, 'Invalid member ID');
	}

	const member = await db
		.prepare(`SELECT * FROM feed_members WHERE id = ?1`)
		.bind(id)
		.first<FeedMember>();

	if (!member) {
		throw error(404, 'Member not found');
	}

	const checksResult = await db
		.prepare(
			`SELECT * FROM feed_checks WHERE member_id = ?1 ORDER BY datetime(checked_at) DESC LIMIT 50`
		)
		.bind(id)
		.all<FeedCheck>();

	return {
		member,
		checks: checksResult.results ?? []
	};
};