import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { checkDueFeeds } from '$lib/server/feeds/checker';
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
		return json({ ok: true, ...result });
	} catch (cause) {
		const message = cause instanceof Error ? cause.message : String(cause);
		return json({ error: message }, { status: 500 });
	}
};