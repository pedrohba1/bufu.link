import { FetchError, fetchHtml, fetchFeed } from './fetch';
import { parseFeedXml } from './parse';
import { checkBadgePresence } from './badge';
import {
	CLASSIFICATION,
	type FeedCheck,
	type FeedMember,
	type FeedStatus
} from './types';
import {
	computeNextCheckAt,
	isoNow,
	shouldRemoveForFailures,
	shouldRemoveForMissingBadge
} from './utils';
import type { D1Database } from '$lib/server/comments';

export type CheckerEnv = {
	DB: D1Database;
};

export async function checkFeedMember(
	member: FeedMember,
	env: CheckerEnv
): Promise<void> {
	const now = new Date();
	const startedAt = Date.now();
	let result: FeedStatus;
	let httpStatus: number | null = null;
	let error: string | null = null;
	let failureCount = member.failure_count;
	let lastSuccessAt = member.last_success_at;
	let badgePresent = member.badge_present;
	let badgeMissingSince = member.badge_missing_since;
	let feedUrl = member.feed_url;
	let title = member.title;
	let description = member.description;
	let siteUrl = member.site_url;
	let hasSourceNamespace = member.has_source_namespace;
	let hasRsscloud = member.has_rsscloud;
	let rsscloudDomain = member.rsscloud_domain;
	let rsscloudPort = member.rsscloud_port;
	let rsscloudPath = member.rsscloud_path;
	let rsscloudProtocol = member.rsscloud_protocol;

	try {
		const siteResult = await fetchHtml(siteUrl);
		httpStatus = siteResult.httpStatus;
		siteUrl = siteResult.finalUrl;

		const badgeResult = checkBadgePresence(siteResult.html);
		if (badgeResult.found) {
			badgePresent = 1;
			badgeMissingSince = null;
		} else {
			if (!badgeMissingSince) {
				badgeMissingSince = isoNow();
			}
			badgePresent = 0;
		}

		if (!feedUrl) {
			result = 'failing';
			error = 'No feed URL discovered yet';
			failureCount++;
		} else {
			try {
				const feedResult = await fetchFeed(feedUrl);
				const feedHttpStatus = feedResult.httpStatus;

				if (CLASSIFICATION.isBlocked(feedHttpStatus)) {
					result = 'blocked';
					error = `HTTP ${feedHttpStatus} indicates access blocked`;
					httpStatus = feedHttpStatus;
					failureCount++;
				} else if (CLASSIFICATION.isFailing(feedHttpStatus)) {
					result = 'failing';
					error = `HTTP ${feedHttpStatus}`;
					httpStatus = feedHttpStatus;
					failureCount++;
				} else if (CLASSIFICATION.isHealthy(feedHttpStatus)) {
					const parsed = parseFeedXml(feedResult.xml);
					if (parsed) {
						result = 'healthy';
						failureCount = 0;
						lastSuccessAt = isoNow();
						if (parsed.title) title = parsed.title;
						if (parsed.description) description = parsed.description;
						hasSourceNamespace = parsed.hasSourceNamespace ? 1 : 0;
						hasRsscloud = parsed.hasRssCloud ? 1 : 0;
						if (parsed.rssCloud) {
							rsscloudDomain = parsed.rssCloud.domain;
							rsscloudPort = parsed.rssCloud.port;
							rsscloudPath = parsed.rssCloud.path;
							rsscloudProtocol = parsed.rssCloud.protocol;
						}
						if (feedResult.finalUrl && feedResult.finalUrl !== feedUrl) {
							feedUrl = feedResult.finalUrl;
						}
					} else {
						result = 'failing';
						error = 'Feed returned valid HTTP but content is not valid RSS/Atom/RDF';
						failureCount++;
					}
				} else {
					result = 'failing';
					error = `Unexpected HTTP status ${feedHttpStatus}`;
					httpStatus = feedHttpStatus;
					failureCount++;
				}
			} catch (feedErr) {
				if (feedErr instanceof FetchError) {
					httpStatus = feedErr.httpStatus ?? null;
					if (feedErr.code === 'timeout') {
						result = 'failing';
						error = `Feed fetch timed out: ${feedErr.message}`;
					} else if (feedErr.code === 'unsafe_url') {
						result = 'blocked';
						error = `Feed URL blocked: ${feedErr.message}`;
					} else {
						result = 'failing';
						error = feedErr.message;
					}
				} else {
					result = 'failing';
					error = feedErr instanceof Error ? feedErr.message : String(feedErr);
				}
				failureCount++;
			}
		}
	} catch (siteErr) {
		if (siteErr instanceof FetchError) {
			httpStatus = siteErr.httpStatus ?? null;
			if (siteErr.code === 'unsafe_url') {
				result = 'blocked';
				error = `Site URL blocked: ${siteErr.message}`;
			} else if (siteErr.code === 'timeout') {
				result = 'failing';
				error = `Site fetch timed out: ${siteErr.message}`;
			} else if (siteErr.httpStatus && CLASSIFICATION.isBlocked(siteErr.httpStatus)) {
				result = 'blocked';
				error = siteErr.message;
			} else {
				result = 'failing';
				error = siteErr.message;
			}
		} else {
			result = 'failing';
			error = siteErr instanceof Error ? siteErr.message : String(siteErr);
		}
		failureCount++;
	}

	if (!badgePresent && badgeMissingSince) {
		if (shouldRemoveForMissingBadge(badgeMissingSince, badgePresent, now)) {
			result = 'removed';
		} else {
			const previousStatus = result;
			if (previousStatus === 'healthy') {
				result = 'badge_missing';
			}
		}
	}

	if (result === 'failing' && failureCount > 0 && lastSuccessAt) {
		if (shouldRemoveForFailures(failureCount, lastSuccessAt, now)) {
			result = 'removed';
		}
	}

	const durationMs = Date.now() - startedAt;
	const nextCheckAt = computeNextCheckAt(result, failureCount, now);

	let removedAt = member.removed_at;
	if (result === 'removed' && !removedAt) {
		removedAt = isoNow();
	}

	await updateMemberAndInsertCheck(env.DB, {
		memberId: member.id,
		siteUrl,
		feedUrl,
		title,
		description,
		status: result,
		httpStatus,
		failureCount,
		lastSuccessAt,
		error,
		hasSourceNamespace,
		hasRsscloud,
		rsscloudDomain,
		rsscloudPort,
		rsscloudPath,
		rsscloudProtocol,
		badgePresent,
		badgeMissingSince,
		removedAt,
		nextCheckAt,
		checkedAt: isoNow(),
		durationMs
	});
}

type MemberUpdate = {
	memberId: number;
	siteUrl: string;
	feedUrl: string | null;
	title: string | null;
	description: string | null;
	status: FeedStatus;
	httpStatus: number | null;
	failureCount: number;
	lastSuccessAt: string | null;
	error: string | null;
	hasSourceNamespace: number;
	hasRsscloud: number;
	rsscloudDomain: string | null;
	rsscloudPort: number | null;
	rsscloudPath: string | null;
	rsscloudProtocol: string | null;
	badgePresent: number;
	badgeMissingSince: string | null;
	removedAt: string | null;
	nextCheckAt: string;
	checkedAt: string;
	durationMs: number;
};

async function updateMemberAndInsertCheck(db: D1Database, u: MemberUpdate): Promise<void> {
	const updateStmt = db.prepare(
		`UPDATE feed_members SET
			site_url = ?1,
			feed_url = ?2,
			title = ?3,
			description = ?4,
			status = ?5,
			http_status = ?6,
			failure_count = ?7,
			last_success_at = ?8,
			last_error = ?9,
			last_checked_at = ?10,
			next_check_at = ?11,
			has_source_namespace = ?12,
			has_rsscloud = ?13,
			rsscloud_domain = ?14,
			rsscloud_port = ?15,
			rsscloud_path = ?16,
			rsscloud_protocol = ?17,
			badge_present = ?18,
			badge_missing_since = ?19,
			removed_at = ?20
		WHERE id = ?21`
	).bind(
		u.siteUrl, u.feedUrl, u.title, u.description, u.status, u.httpStatus,
		u.failureCount, u.lastSuccessAt, u.error, u.checkedAt, u.nextCheckAt,
		u.hasSourceNamespace, u.hasRsscloud, u.rsscloudDomain, u.rsscloudPort,
		u.rsscloudPath, u.rsscloudProtocol, u.badgePresent, u.badgeMissingSince,
		u.removedAt, u.memberId
	);

	const insertStmt = db.prepare(
		`INSERT INTO feed_checks (member_id, checked_at, result, http_status, duration_ms, error)
		 VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
	).bind(
		u.memberId, u.checkedAt, u.status, u.httpStatus, u.durationMs, u.error
	);

	await db.batch([updateStmt, insertStmt]);
}

export async function checkDueFeeds(
	env: CheckerEnv,
	batchSize: number = 15
): Promise<{ checked: number; errors: string[] }> {
	const now = isoNow();

	const result = await env.DB.prepare(
		`SELECT * FROM feed_members
		 WHERE next_check_at <= ?1
		   AND removed_at IS NULL
		 ORDER BY next_check_at ASC
		 LIMIT ?2`
	).bind(now, batchSize).all<FeedMember>();

	if (!result.success) {
		throw new Error(`Failed to query due feeds: ${result.error || 'unknown error'}`);
	}

	const members = result.results;
	let checked = 0;
	const errors: string[] = [];

	for (const member of members) {
		try {
			await checkFeedMember(member, env);
			checked++;
		} catch (err) {
			const message = err instanceof Error ? err.message : String(err);
			errors.push(`member ${member.id} (${member.site_url}): ${message}`);
		}
	}

	return { checked, errors };
}