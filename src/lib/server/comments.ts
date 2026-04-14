export type D1Result<T> = {
	results: T[];
	success: boolean;
	error?: string;
};

export type D1PreparedStatement = {
	bind: (...values: unknown[]) => D1PreparedStatement;
	all<T>(): Promise<D1Result<T>>;
	first<T>(): Promise<T | null>;
	run<T = unknown>(): Promise<D1Result<T>>;
};

export type D1Database = {
	prepare(query: string): D1PreparedStatement;
};

export type CommentRecord = {
	id: number;
	article_slug: string;
	author_name: string;
	email: string | null;
	body: string;
	created_at: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getClientIp = (request: Request): string | null => {
	const cfIp = request.headers.get('cf-connecting-ip');
	if (cfIp) return cfIp;

	const forwardedFor = request.headers.get('x-forwarded-for');
	if (!forwardedFor) return null;

	const [firstIp] = forwardedFor.split(',');
	return firstIp?.trim() || null;
};

export const hashIp = async (ip: string, pepper: string): Promise<string> => {
	const data = new TextEncoder().encode(`${pepper}:${ip}`);
	const digest = await crypto.subtle.digest('SHA-256', data);
	return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

export const sanitizeCommentInput = (input: {
	authorName: unknown;
	email: unknown;
	body: unknown;
}) => {
	const authorName = typeof input.authorName === 'string' ? input.authorName.trim() : '';
	const emailRaw = typeof input.email === 'string' ? input.email.trim() : '';
	const body = typeof input.body === 'string' ? input.body.trim() : '';

	if (!body) {
		throw new Error('Comment body is required.');
	}

	if (body.length > 5000) {
		throw new Error('Comment body is too long (max 5000 characters).');
	}

	if (emailRaw && !EMAIL_PATTERN.test(emailRaw)) {
		throw new Error('Email format is invalid.');
	}

	return {
		authorName: authorName || 'Anonymous',
		email: emailRaw || null,
		body
	};
};

export const listCommentsByArticle = async (
	db: D1Database,
	articleSlug: string,
	limit = 200
): Promise<CommentRecord[]> => {
	const stmt = db
		.prepare(
			`SELECT id, article_slug, author_name, email, body, created_at
			 FROM comments
			 WHERE article_slug = ?1
			 ORDER BY datetime(created_at) ASC
			 LIMIT ?2`
		)
		.bind(articleSlug, limit);

	const result = await stmt.all<CommentRecord>();
	if (!result.success) {
		throw new Error(result.error || 'Failed to list comments.');
	}
	return result.results;
};

export const insertCommentWithRateLimit = async (
	db: D1Database,
	args: {
		articleSlug: string;
		authorName: string;
		email: string | null;
		body: string;
		ipHash: string;
	}
): Promise<{ inserted: boolean; hourlyCount: number }> => {
	const statement = db
		.prepare(
			`WITH recent AS (
				SELECT COUNT(*) AS hourly_count
				FROM comments
				WHERE ip_hash = ?1
				  AND datetime(created_at) > datetime('now', '-1 hour')
			), inserted AS (
				INSERT INTO comments (article_slug, author_name, email, body, ip_hash)
				SELECT ?2, ?3, ?4, ?5, ?1
				WHERE (SELECT hourly_count FROM recent) < 10
				RETURNING id
			)
			SELECT
				EXISTS(SELECT 1 FROM inserted) AS inserted,
				(SELECT hourly_count FROM recent) AS hourly_count;`
		)
		.bind(args.ipHash, args.articleSlug, args.authorName, args.email, args.body);

	const result = await statement.first<{ inserted: 0 | 1; hourly_count: number }>();
	if (!result) {
		throw new Error('Failed to insert comment.');
	}

	return {
		inserted: result.inserted === 1,
		hourlyCount: result.hourly_count
	};
};
