import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { checkDueFeeds } from '$lib/server/feeds/checker';
import { checkAndPingFeed } from '$lib/server/feeds/auto_ping';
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

	try {
		const result = await checkDueFeeds({ DB: db }, 15);

		let pingResult = null;
		try {
			pingResult = await checkAndPingFeed(db);
		} catch (cause) {
			console.error('[cron] rssCloud ping failed:', cause);
		}

		return json({ ok: true, ...result, ping: pingResult });
	} catch (cause) {
		const message = cause instanceof Error ? cause.message : String(cause);
		return json({ error: message }, { status: 500 });
	}
};