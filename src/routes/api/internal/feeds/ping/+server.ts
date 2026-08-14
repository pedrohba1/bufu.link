import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { pingSubscribers, cleanupExpiredSubscriptions } from '$lib/server/feeds/rsscloud';
import type { D1Database } from '$lib/server/comments';

export const POST: RequestHandler = async ({ platform, url }) => {
	const secret = url.searchParams.get('secret');
	if (secret !== platform?.env?.ADMIN_SECRET) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const db = platform?.env?.DB as D1Database | undefined;
	if (!db) {
		return json({ error: 'Database not configured' }, { status: 500 });
	}

	const cleaned = await cleanupExpiredSubscriptions(db);
	const result = await pingSubscribers(db);

	return json({
		ok: true,
		notified: result.notified,
		failed: result.failed,
		cleanedUp: cleaned
	});
};