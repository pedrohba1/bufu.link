import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { checkFeedMember } from '$lib/server/feeds/checker';
import { isoNow } from '$lib/server/feeds/utils';
import type { FeedMember, FeedStatus } from '$lib/server/feeds/types';
import type { D1Database } from '$lib/server/comments';

function authenticate(request: Request, platform: App.Platform | undefined): D1Database {
	const secret = platform?.env?.ADMIN_SECRET;
	if (!secret) {
		throw json({ error: 'Admin secret not configured' }, { status: 500 });
	}

	const auth = request.headers.get('authorization');
	const match = auth?.match(/^Bearer\s+(.+)$/i);
	const url = new URL(request.url);
	const token = match?.[1] ?? url.searchParams.get('secret');

	if (!token || token !== secret) {
		throw json({ error: 'Unauthorized' }, { status: 401 });
	}

	const db = platform?.env?.DB;
	if (!db) {
		throw json({ error: 'Database not configured' }, { status: 500 });
	}

	return db as D1Database;
}

export const GET: RequestHandler = async ({ params, request, platform }) => {
	const db = authenticate(request, platform);
	const id = parseInt(params.id!, 10);

	if (isNaN(id)) {
		return json({ error: 'Invalid member ID' }, { status: 400 });
	}

	const member = await db
		.prepare(`SELECT * FROM feed_members WHERE id = ?1`)
		.bind(id)
		.first<FeedMember>();

	if (!member) {
		return json({ error: 'Member not found' }, { status: 404 });
	}

	const checks = await db
		.prepare(
			`SELECT * FROM feed_checks WHERE member_id = ?1 ORDER BY datetime(checked_at) DESC LIMIT 50`
		)
		.bind(id)
		.all();

	return json({ member, checks: checks.results });
};

export const PATCH: RequestHandler = async ({ params, request, platform }) => {
	const db = authenticate(request, platform);
	const id = parseInt(params.id!, 10);

	if (isNaN(id)) {
		return json({ error: 'Invalid member ID' }, { status: 400 });
	}

	const member = await db
		.prepare(`SELECT * FROM feed_members WHERE id = ?1`)
		.bind(id)
		.first<FeedMember>();

	if (!member) {
		return json({ error: 'Member not found' }, { status: 404 });
	}

	const body = await request.json().catch(() => {
		throw json({ error: 'Body must be valid JSON' }, { status: 400 });
	});

	const allowedFields: Record<string, string> = {
		feed_url: 'feed_url',
		title: 'title',
		description: 'description',
		site_url: 'site_url'
	};

	const updates: string[] = [];
	const values: unknown[] = [];

	for (const [bodyKey, dbCol] of Object.entries(allowedFields)) {
		if (bodyKey in body) {
			updates.push(`${dbCol} = ?${updates.length + 1}`);
			values.push(body[bodyKey] ?? null);
		}
	}

	if (body.recheck === true) {
		updates.push(`next_check_at = ?${updates.length + 1}`);
		values.push(isoNow());
	}

	if (body.status && ['pending', 'healthy', 'failing', 'blocked', 'badge_missing'].includes(body.status)) {
		updates.push(`status = ?${updates.length + 1}`);
		values.push(body.status);

		if (body.status === 'healthy') {
			updates.push(`failure_count = ?${updates.length + 1}`);
			values.push(0);
		}
	}

	if (updates.length === 0) {
		return json({ error: 'No valid fields to update' }, { status: 400 });
	}

	values.push(id);

	await db
		.prepare(`UPDATE feed_members SET ${updates.join(', ')} WHERE id = ?${values.length}`)
		.bind(...values)
		.run();

	if (body.recheck === true) {
		const updatedMember = await db
			.prepare(`SELECT * FROM feed_members WHERE id = ?1`)
			.bind(id)
			.first<FeedMember>();

		if (updatedMember) {
			try {
				await checkFeedMember(updatedMember, { DB: db });
			} catch {
				// Non-fatal
			}
		}
	}

	const finalMember = await db
		.prepare(`SELECT * FROM feed_members WHERE id = ?1`)
		.bind(id)
		.first<FeedMember>();

	return json({ ok: true, member: finalMember });
};

export const DELETE: RequestHandler = async ({ params, request, platform }) => {
	const db = authenticate(request, platform);
	const id = parseInt(params.id!, 10);

	if (isNaN(id)) {
		return json({ error: 'Invalid member ID' }, { status: 400 });
	}

	const member = await db
		.prepare(`SELECT * FROM feed_members WHERE id = ?1`)
		.bind(id)
		.first<FeedMember>();

	if (!member) {
		return json({ error: 'Member not found' }, { status: 404 });
	}

	const now = isoNow();

	await db
		.prepare(
			`UPDATE feed_members SET status = 'removed', removed_at = ?1 WHERE id = ?2`
		)
		.bind(now, id)
		.run();

	return json({ ok: true, removed_at: now });
};