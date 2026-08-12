export type FeedStatus =
	| 'pending'
	| 'healthy'
	| 'failing'
	| 'blocked'
	| 'badge_missing'
	| 'removed';

export const FEED_STATUSES: Record<FeedStatus, FeedStatus> = {
	pending: 'pending',
	healthy: 'healthy',
	failing: 'failing',
	blocked: 'blocked',
	badge_missing: 'badge_missing',
	removed: 'removed'
};

export type FeedMember = {
	id: number;
	site_url: string;
	feed_url: string | null;
	title: string | null;
	description: string | null;
	added_at: string;
	last_checked_at: string | null;
	last_success_at: string | null;
	next_check_at: string | null;
	status: FeedStatus;
	http_status: number | null;
	failure_count: number;
	last_error: string | null;
	has_source_namespace: number;
	has_rsscloud: number;
	rsscloud_domain: string | null;
	rsscloud_port: number | null;
	rsscloud_path: string | null;
	rsscloud_protocol: string | null;
	badge_present: number;
	badge_missing_since: string | null;
	removed_at: string | null;
};

export type FeedCheck = {
	id: number;
	member_id: number;
	checked_at: string;
	result: FeedStatus;
	http_status: number | null;
	duration_ms: number | null;
	error: string | null;
};

export type FeedDiscoveryResult = {
	siteUrl: string;
	feedUrl: string;
	title: string | null;
	description: string | null;
	hasSourceNamespace: boolean;
	hasRssCloud: boolean;
	rssCloud: {
		domain: string | null;
		port: number | null;
		path: string | null;
		protocol: string | null;
	} | null;
};

export type ParsedFeed = {
	title: string | null;
	description: string | null;
	siteUrl: string | null;
	feedUrl: string;
	hasSourceNamespace: boolean;
	hasRssCloud: boolean;
	rssCloud: {
		domain: string | null;
		port: number | null;
		path: string | null;
		protocol: string | null;
	} | null;
};

export type CheckResult = {
	status: FeedStatus;
	httpStatus: number | null;
	error: string | null;
	durationMs: number;
	discovery: FeedDiscoveryResult | null;
};

export const ACTIVE_STATUSES: FeedStatus[] = ['pending', 'healthy', 'failing', 'blocked'];

export const REMOVAL_RULES = {
	MAX_FAILURE_DAYS: 21,
	BADGE_REMOVAL_DAYS: 7,
	MIN_BADGE_MISSING_OBSERVATIONS: 2
} as const;

export const CHECK_INTERVALS = {
	HEALTHY_MIN_HOURS: 6,
	HEALTHY_MAX_HOURS: 12,
	FAILING_FIRST_HOURS: 1,
	FAILING_SECOND_HOURS: 6,
	FAILING_DAILY_HOURS: 24,
	BLOCKED_MIN_HOURS: 72,
	BLOCKED_MAX_HOURS: 168,
	BADGE_MISSING_HOURS: 24,
	PENDING_HOURS: 1
} as const;

export const CLASSIFICATION = {
	isBlocked: (httpStatus: number | null): boolean => {
		if (httpStatus === null) return false;
		return httpStatus === 401 || httpStatus === 403 || httpStatus === 429;
	},
	isFailing: (httpStatus: number | null): boolean => {
		if (httpStatus === null) return true;
		if (httpStatus >= 500) return true;
		if (httpStatus === 404 || httpStatus === 410) return true;
		return false;
	},
	isHealthy: (httpStatus: number | null): boolean => {
		if (httpStatus === null) return false;
		return httpStatus >= 200 && httpStatus < 300;
	}
} as const;