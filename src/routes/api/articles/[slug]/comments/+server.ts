import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	getClientIp,
	hashIp,
	insertCommentWithRateLimit,
	listCommentsByArticle,
	sanitizeCommentInput
} from '$lib/server/comments';
import { getArticle } from '$lib/server/articles';

const MISSING_DB_MESSAGE =
	'Comments database is not configured. Add a D1 binding named COMMENTS_DB.';

const getErrorMessage = (cause: unknown) =>
	cause instanceof Error ? cause.message : String(cause);

const getDbFromPlatform = (platform: App.Platform | undefined) => {
	const db = platform?.env?.COMMENTS_DB;
	if (!db) throw error(500, MISSING_DB_MESSAGE);
	return db;
};

const getPepperFromPlatform = (platform: App.Platform | undefined) => {
	const pepper = platform?.env?.COMMENT_IP_PEPPER ?? process.env.COMMENT_IP_PEPPER;
	if (!pepper) {
		throw error(500, 'Missing COMMENT_IP_PEPPER secret.');
	}
	return pepper;
};

export const GET: RequestHandler = async ({ params, platform }) => {
	const slug = params.slug;
	if (!slug) throw error(400, 'Missing slug');

	const article = await getArticle(slug);
	if (!article) throw error(404, 'Article not found');

	const db = getDbFromPlatform(platform);

	try {
		const comments = await listCommentsByArticle(db, slug);
		return json({ comments });
	} catch (cause) {
		const message = `Failed to fetch comments for ${slug}: ${getErrorMessage(cause)}`;
		console.error(message, { slug, cause });
		throw error(500, message);
	}
};

export const POST: RequestHandler = async ({ params, platform, request }) => {
	const slug = params.slug;
	if (!slug) throw error(400, 'Missing slug');

	const article = await getArticle(slug);
	if (!article) throw error(404, 'Article not found');

	const db = getDbFromPlatform(platform);
	const pepper = getPepperFromPlatform(platform);

	const payload = await request.json().catch(() => {
		throw error(400, 'Body must be valid JSON.');
	});

	let validated: { authorName: string; email: string | null; body: string };
	try {
		validated = sanitizeCommentInput({
			authorName: payload?.authorName,
			email: payload?.email,
			body: payload?.body
		});
	} catch (validationError) {
		const message = validationError instanceof Error ? validationError.message : 'Invalid comment.';
		throw error(400, message);
	}

	const ip = getClientIp(request);
	if (!ip) {
		throw error(400, 'Unable to resolve client IP for rate limiting.');
	}

	const ipHash = await hashIp(ip, pepper);

	try {
		const result = await insertCommentWithRateLimit(db, {
			articleSlug: slug,
			authorName: validated.authorName,
			email: validated.email,
			body: validated.body,
			ipHash
		});

		if (!result.inserted) {
			throw error(429, 'Rate limit exceeded: max 10 comments per IP each hour.');
		}

		return json({ ok: true, remainingThisHour: Math.max(0, 9 - result.hourlyCount) }, { status: 201 });
	} catch (cause) {
		if (cause && typeof cause === 'object' && 'status' in cause) {
			throw cause;
		}

		const message = `Failed to post comment for ${slug}: ${getErrorMessage(cause)}`;
		console.error(message, { slug, cause });
		throw error(500, message);
	}
};
