import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { discoverFeed } from '$lib/server/feeds/discover';
import { DiscoveryError } from '$lib/server/feeds/discover';
import { checkFeedMember } from '$lib/server/feeds/checker';
import { computeNextCheckAt, isoNow, normalizeUrl } from '$lib/server/feeds/utils';
import type { FeedMember, FeedStatus } from '$lib/server/feeds/types';
import type { D1Database } from '$lib/server/comments';
import { ACTIVE_STATUSES } from '$lib/server/feeds/types';

function requireAdmin(platform: App.Platform | undefined): D1Database {
	const secret = platform?.env?.ADMIN_SECRET;
	if (!secret) {
		throw json({ error: 'Admin secret not configured' }, { status: 500 });
	}

	const authHeader = secret;
	return platform!.env!.DB as D1Database;
}

function authenticate(request: Request, platform: App.Platform | undefined): D1Database {
	const secret = platform?.env?.ADMIN_SECRET;
	if (!secret) {
		throw json({ error: 'Admin secret not configured' }, { status: 500 });
	}

	const auth = request.headers.get('authorization');
	const match = auth?.match(/^Bearer\s+(.+)$/i);
	const token = match?.[1] ?? new URL(request.url).searchParams.get('secret');

	if (!token || token !== secret) {
		throw json({ error: 'Unauthorized' }, { status: 401 });
	}

	const db = platform?.env?.DB;
	if (!db) {
		throw json({ error: 'Database not configured' }, { status: 500 });
	}

	return db as D1Database;
}

export const GET: RequestHandler = async ({ url, platform }) => {
	const secret = platform?.env?.ADMIN_SECRET;
	if (!secret) {
		return json({ error: 'Admin secret not configured' }, { status: 500 });
	}

	const auth = url.searchParams.get('secret');
	if (auth !== secret) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const db = platform?.env?.DB as D1Database | undefined;
	if (!db) {
		return json({ error: 'Database not configured' }, { status: 500 });
	}

	const status = url.searchParams.get('status');
	const limit = Math.min(parseInt(url.searchParams.get('limit') || '100', 10), 500);
	const offset = parseInt(url.searchParams.get('offset') || '0', 10);

	let query: string;
	let params: unknown[];

	if (status && ACTIVE_STATUSES.includes(status as FeedStatus)) {
		query = `SELECT * FROM feed_members WHERE status = ?1 AND removed_at IS NULL ORDER BY datetime(added_at) DESC LIMIT ?2 OFFSET ?3`;
		params = [status, limit, offset];
	} else if (status === 'removed') {
		query = `SELECT * FROM feed_members WHERE removed_at IS NOT NULL ORDER BY datetime(removed_at) DESC LIMIT ?1 OFFSET ?2`;
		params = [limit, offset];
	} else {
		query = `SELECT * FROM feed_members WHERE removed_at IS NULL ORDER BY datetime(added_at) DESC LIMIT ?1 OFFSET ?2`;
		params = [limit, offset];
	}

	const result = await db.prepare(query).bind(...params).all<FeedMember>();

	if (!result.success) {
		return json({ error: result.error || 'Query failed' }, { status: 500 });
	}

	const countResult = await db
		.prepare(`SELECT COUNT(*) as total FROM feed_members WHERE removed_at IS NULL`)
		.first<{ total: number }>();

	return json({
		members: result.results,
		total: countResult?.total ?? 0,
		limit,
		offset
	});
};

export const POST: RequestHandler = async ({ request, platform }) => {
	const db = authenticate(request, platform);

	const body = await request.json().catch(() => {
		throw json({ error: 'Body must be valid JSON' }, { status: 400 });
	});

	const siteUrl = typeof body?.siteUrl === 'string' ? body.siteUrl.trim() : '';
	if (!siteUrl) {
		return json({ error: 'siteUrl is required' }, { status: 400 });
	}

	let normalizedUrl: string;
	try {
		normalizedUrl = normalizeUrl(siteUrl);
	} catch {
		return json({ error: 'Invalid URL format' }, { status: 400 });
	}

	const existing = await db
		.prepare(`SELECT id, status FROM feed_members WHERE site_url = ?1`)
		.bind(normalizedUrl)
		.first<{ id: number; status: string }>();

	if (existing) {
		if (existing.status === 'removed') {
			await db
				.prepare(
					`UPDATE feed_members SET status = 'pending', removed_at = NULL, next_check_at = ?1 WHERE id = ?2`
				)
				.bind(isoNow(), existing.id)
				.run();
			return json({ ok: true, id: existing.id, action: 'restored' });
		}
		return json({ error: 'Site already exists', id: existing.id }, { status: 409 });
	}

	const now = isoNow();
	const nextCheck = computeNextCheckAt('pending', 0);

	const insertResult = await db
		.prepare(
			`INSERT INTO feed_members (site_url, added_at, status, next_check_at, badge_present)
			 VALUES (?1, ?2, 'pending', ?3, 1)`
		)
		.bind(normalizedUrl, now, nextCheck)
		.run();

	if (!insertResult.success) {
		return json({ error: insertResult.error || 'Insert failed' }, { status: 500 });
	}

	const member = await db
		.prepare(`SELECT * FROM feed_members WHERE site_url = ?1`)
		.bind(normalizedUrl)
		.first<FeedMember>();

	if (!member) {
		return json({ error: 'Failed to retrieve inserted member' }, { status: 500 });
	}

	let discoveryResult = null;
	if (body.discover !== false) {
		try {
			discoveryResult = await discoverFeed(normalizedUrl);

			await db
				.prepare(
					`UPDATE feed_members SET
						feed_url = ?1, title = ?2, description = ?3,
						has_source_namespace = ?4, has_rsscloud = ?5,
						rsscloud_domain = ?6, rsscloud_port = ?7,
						rsscloud_path = ?8, rsscloud_protocol = ?9,
						site_url = ?10
					WHERE id = ?11`
				)
				.bind(
					discoveryResult.feedUrl,
					discoveryResult.title,
					discoveryResult.description,
					discoveryResult.hasSourceNamespace ? 1 : 0,
					discoveryResult.hasRssCloud ? 1 : 0,
					discoveryResult.rssCloud?.domain ?? null,
					discoveryResult.rssCloud?.port ?? null,
					discoveryResult.rssCloud?.path ?? null,
					discoveryResult.rssCloud?.protocol ?? null,
					discoveryResult.siteUrl,
					member.id
				)
				.run();
		} catch (cause) {
			const error =
				cause instanceof DiscoveryError
					? { code: cause.code, message: cause.message, httpStatus: cause.httpStatus }
					: { code: 'unknown', message: cause instanceof Error ? cause.message : String(cause) };
			discoveryResult = { error };
		}
	}

	if (body.check !== false && member) {
		const updatedMember = await db
			.prepare(`SELECT * FROM feed_members WHERE id = ?1`)
			.bind(member.id)
			.first<FeedMember>();

		if (updatedMember) {
			try {
				await checkFeedMember(updatedMember, { DB: db });
			} catch {
				// Non-fatal: member is created, check will retry on next cron
			}
		}
	}

	const finalMember = await db
		.prepare(`SELECT * FROM feed_members WHERE id = ?1`)
		.bind(member.id)
		.first<FeedMember>();

	return json({ ok: true, id: member.id, member: finalMember, discovery: discoveryResult }, { status: 201 });
};