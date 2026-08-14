import type { D1Database } from '$lib/server/comments';
import { getArticles } from '$lib/server/articles';
import { pingSubscribers, cleanupExpiredSubscriptions } from './rsscloud';
import { isoNow } from './utils';

type PingResult = {
	pinged: boolean;
	reason: string;
	notified: number;
	failed: number;
};

export async function checkAndPingFeed(
	db: D1Database
): Promise<PingResult> {
	const articles = getArticles(undefined, 'en');
	if (articles.length === 0) {
		return { pinged: false, reason: 'No articles found', notified: 0, failed: 0 };
	}

	const newestDate = articles
		.map((a) => new Date(a.date).getTime())
		.sort((a, b) => b - a)[0];

	const newestArticle = articles.find((a) => new Date(a.date).getTime() === newestDate);
	const newestKey = `${newestArticle?.slug ?? ''}|${newestArticle?.date ?? ''}`;

	const state = await db
		.prepare(`SELECT value FROM app_state WHERE key = ?1`)
		.bind('last_feed_ping_article')
		.first<{ value: string }>();

	const lastPingedKey = state?.value ?? '';

	if (lastPingedKey === newestKey) {
		return { pinged: false, reason: 'No new articles since last ping', notified: 0, failed: 0 };
	}

	await cleanupExpiredSubscriptions(db);

	const result = await pingSubscribers(db);

	const now = isoNow();
	const existingUpdate = await db
		.prepare(`SELECT key FROM app_state WHERE key = ?1`)
		.bind('last_feed_ping_article')
		.first();

	if (existingUpdate) {
		await db
			.prepare(`UPDATE app_state SET value = ?1, updated_at = ?2 WHERE key = ?3`)
			.bind(newestKey, now, 'last_feed_ping_article')
			.run();
	} else {
		await db
			.prepare(`INSERT INTO app_state (key, value, updated_at) VALUES (?1, ?2, ?3)`)
			.bind('last_feed_ping_article', newestKey, now)
			.run();
	}

	return {
		pinged: true,
		reason: `New article detected: ${newestArticle?.title}`,
		notified: result.notified,
		failed: result.failed
	};
}