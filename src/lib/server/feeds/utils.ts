import { CHECK_INTERVALS, REMOVAL_RULES, type FeedStatus } from './types';

export function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export function normalizeUrl(raw: string): string {
	let url: URL;
	try {
		url = new URL(raw.trim());
	} catch {
		throw new Error(`Invalid URL: ${raw}`);
	}

	if (url.protocol !== 'http:' && url.protocol !== 'https:') {
		throw new Error(`Unsupported protocol: ${url.protocol}`);
	}

	url.hostname = url.hostname.toLowerCase();

	if (url.pathname === '/' || url.pathname === '') {
		url.pathname = '/';
	}

	url.hash = '';

	const href = url.href;
	return href.endsWith('/') && href.length > url.origin.length + 1
		? href.slice(0, -1)
		: href;
}

export function isPrivateAddress(hostname: string): boolean {
	const lower = hostname.toLowerCase();

	if (lower === 'localhost' || lower === 'localhost.localdomain') return true;
	if (lower.endsWith('.local') || lower.endsWith('.localhost')) return true;
	if (lower === '0.0.0.0') return true;

	const ipv4Private = /^(127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|169\.254\.\d+\.\d+|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+)$/;
	if (ipv4Private.test(lower)) return true;

	const parts = lower.split('.');
	if (parts.length === 4) {
		const second = parseInt(parts[1], 10);
		if (parts[0] === '172' && second >= 16 && second <= 31) return true;
	}

	if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80:') || lower.startsWith('fe80::')) return true;
	if (lower === '::1') return true;

	if (/^\[.*\]$/.test(lower)) {
		const inner = lower.slice(1, -1);
		if (inner.startsWith('fc') || inner.startsWith('fd') || inner === '::1' || inner.startsWith('fe80:')) return true;
	}

	return false;
}

export function isSafeUrl(raw: string): boolean {
	let url: URL;
	try {
		url = new URL(raw);
	} catch {
		return false;
	}

	if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
	if (isPrivateAddress(url.hostname)) return false;

	return true;
}

export function computeNextCheckAt(
	status: FeedStatus,
	failureCount: number,
	now: Date = new Date()
): string {
	let hours: number;

	switch (status) {
		case 'pending':
			hours = CHECK_INTERVALS.PENDING_HOURS;
			break;
		case 'healthy':
			hours = jittered(
				CHECK_INTERVALS.HEALTHY_MIN_HOURS,
				CHECK_INTERVALS.HEALTHY_MAX_HOURS
			);
			break;
		case 'failing':
			if (failureCount <= 1) {
				hours = CHECK_INTERVALS.FAILING_FIRST_HOURS;
			} else if (failureCount <= 3) {
				hours = CHECK_INTERVALS.FAILING_SECOND_HOURS;
			} else {
				hours = CHECK_INTERVALS.FAILING_DAILY_HOURS;
			}
			break;
		case 'blocked':
			hours = jittered(
				CHECK_INTERVALS.BLOCKED_MIN_HOURS,
				CHECK_INTERVALS.BLOCKED_MAX_HOURS
			);
			break;
		case 'badge_missing':
			hours = CHECK_INTERVALS.BADGE_MISSING_HOURS;
			break;
		default:
			hours = CHECK_INTERVALS.HEALTHY_MAX_HOURS;
	}

	const next = new Date(now.getTime() + hours * 3600_000);
	return next.toISOString();
}

function jittered(minHours: number, maxHours: number): number {
	const range = maxHours - minHours;
	return minHours + Math.random() * range;
}

export function shouldRemoveForFailures(
	failureCount: number,
	lastSuccessAt: string | null,
	now: Date = new Date()
): boolean {
	if (!lastSuccessAt) return false;
	const daysSinceSuccess = (now.getTime() - new Date(lastSuccessAt).getTime()) / (86400_000);
	return daysSinceSuccess >= REMOVAL_RULES.MAX_FAILURE_DAYS && failureCount > 0;
}

export function shouldRemoveForMissingBadge(
	badgeMissingSince: string | null,
	badgePresent: number,
	now: Date = new Date()
): boolean {
	if (!badgeMissingSince || badgePresent) return false;
	const daysMissing = (now.getTime() - new Date(badgeMissingSince).getTime()) / (86400_000);
	return daysMissing >= REMOVAL_RULES.BADGE_REMOVAL_DAYS;
}

export function isoNow(): string {
	return new Date().toISOString();
}