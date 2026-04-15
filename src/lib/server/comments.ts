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

const getErrorMessage = (cause: unknown) =>
	cause instanceof Error ? cause.message : String(cause);

const ensureCommentsSchema = async (db: D1Database) => {
	const statements = [
		`CREATE TABLE IF NOT EXISTS comments (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			article_slug TEXT NOT NULL,
			author_name TEXT NOT NULL,
			email TEXT,
			body TEXT NOT NULL,
			ip_hash TEXT NOT NULL,
			created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,
		'CREATE INDEX IF NOT EXISTS idx_comments_article_created ON comments(article_slug, created_at)',
		'CREATE INDEX IF NOT EXISTS idx_comments_ip_created ON comments(ip_hash, created_at)'
	];

	for (const statement of statements) {
		const result = await db.prepare(statement).run();
		if (!result.success) {
			throw new Error(result.error || 'Failed to initialize comments schema.');
		}
	}
};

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
	await ensureCommentsSchema(db);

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
	let hourlyCount = 0;

	await ensureCommentsSchema(db);

	try {
		const recentStatement = db
			.prepare(
				`SELECT COUNT(*) AS hourly_count
				 FROM comments
				 WHERE ip_hash = ?1
				   AND datetime(created_at) > datetime('now', '-1 hour')`
			)
			.bind(args.ipHash);

		const recent = await recentStatement.first<{ hourly_count: number }>();
		hourlyCount = Number(recent?.hourly_count ?? 0);
	} catch (cause) {
		throw new Error(`Rate-limit query failed: ${getErrorMessage(cause)}`);
	}

	if (hourlyCount >= 10) {
		return {
			inserted: false,
			hourlyCount
		};
	}

	try {
		const insertResult = await db
			.prepare(
				`INSERT INTO comments (article_slug, author_name, email, body, ip_hash)
				 VALUES (?1, ?2, ?3, ?4, ?5)`
			)
			.bind(args.articleSlug, args.authorName, args.email, args.body, args.ipHash)
			.run();

		if (!insertResult.success) {
			throw new Error(insertResult.error || 'Unknown D1 run() failure.');
		}
	} catch (cause) {
		throw new Error(`Comment insert failed: ${getErrorMessage(cause)}`);
	}

	return {
		inserted: true,
		hourlyCount
	};
};
