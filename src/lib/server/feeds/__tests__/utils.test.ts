import { describe, it, expect } from 'vitest';
import {
	normalizeUrl,
	isPrivateAddress,
	isSafeUrl,
	escapeXml,
	computeNextCheckAt,
	shouldRemoveForFailures,
	shouldRemoveForMissingBadge,
	isoNow
} from '../utils';

describe('normalizeUrl', () => {
	it('normalizes HTTPS URLs', () => {
		expect(normalizeUrl('https://Example.COM/Path/')).toBe('https://example.com/Path');
	});

	it('normalizes root URLs without trailing slash', () => {
		expect(normalizeUrl('https://example.com/')).toBe('https://example.com/');
	});

	it('preserves query parameters', () => {
		expect(normalizeUrl('https://example.com/feed?format=rss')).toBe('https://example.com/feed?format=rss');
	});

	it('strips fragments', () => {
		expect(normalizeUrl('https://example.com/page#section')).toBe('https://example.com/page');
	});

	it('lowercases hostname', () => {
		expect(normalizeUrl('https://EXAMPLE.COM/Feed')).toBe('https://example.com/Feed');
	});

	it('rejects non-HTTP protocols', () => {
		expect(() => normalizeUrl('ftp://example.com')).toThrow('Unsupported protocol');
		expect(() => normalizeUrl('javascript:alert(1)')).toThrow();
	});

	it('rejects invalid URLs', () => {
		expect(() => normalizeUrl('not a url')).toThrow('Invalid URL');
	});
});

describe('isPrivateAddress', () => {
	it('blocks localhost', () => {
		expect(isPrivateAddress('localhost')).toBe(true);
		expect(isPrivateAddress('localhost.localdomain')).toBe(true);
	});

	it('blocks .local and .localhost domains', () => {
		expect(isPrivateAddress('myhost.local')).toBe(true);
		expect(isPrivateAddress('myhost.localhost')).toBe(true);
	});

	it('blocks 127.x range', () => {
		expect(isPrivateAddress('127.0.0.1')).toBe(true);
		expect(isPrivateAddress('127.1.2.3')).toBe(true);
	});

	it('blocks 10.x range', () => {
		expect(isPrivateAddress('10.0.0.1')).toBe(true);
		expect(isPrivateAddress('10.255.255.255')).toBe(true);
	});

	it('blocks 172.16-31.x range', () => {
		expect(isPrivateAddress('172.16.0.1')).toBe(true);
		expect(isPrivateAddress('172.31.255.255')).toBe(true);
	});

	it('allows 172.1-15.x and 172.32+ range', () => {
		expect(isPrivateAddress('172.15.0.1')).toBe(false);
		expect(isPrivateAddress('172.32.0.1')).toBe(false);
	});

	it('blocks 192.168.x range', () => {
		expect(isPrivateAddress('192.168.1.1')).toBe(true);
		expect(isPrivateAddress('192.168.0.100')).toBe(true);
	});

	it('blocks link-local 169.254.x range', () => {
		expect(isPrivateAddress('169.254.1.1')).toBe(true);
	});

	it('blocks Cloudflare metadata 100.64/10 range', () => {
		expect(isPrivateAddress('100.64.0.1')).toBe(true);
		expect(isPrivateAddress('100.127.255.255')).toBe(true);
	});

	it('allows 100.0-63.x and 100.128+ range', () => {
		expect(isPrivateAddress('100.63.0.1')).toBe(false);
		expect(isPrivateAddress('100.128.0.1')).toBe(false);
	});

	it('blocks 0.0.0.0', () => {
		expect(isPrivateAddress('0.0.0.0')).toBe(true);
	});

	it('blocks IPv6 unique local fc/fd', () => {
		expect(isPrivateAddress('fc00::1')).toBe(true);
		expect(isPrivateAddress('fd12:3456::1')).toBe(true);
	});

	it('blocks IPv6 loopback ::1', () => {
		expect(isPrivateAddress('::1')).toBe(true);
	});

	it('blocks IPv6 link-local fe80::', () => {
		expect(isPrivateAddress('fe80::1')).toBe(true);
	});

	it('allows public addresses', () => {
		expect(isPrivateAddress('8.8.8.8')).toBe(false);
		expect(isPrivateAddress('1.1.1.1')).toBe(false);
		expect(isPrivateAddress('example.com')).toBe(false);
	});
});

describe('isSafeUrl', () => {
	it('returns true for public HTTPS URLs', () => {
		expect(isSafeUrl('https://example.com/feed.xml')).toBe(true);
	});

	it('returns false for private addresses', () => {
		expect(isSafeUrl('http://127.0.0.1/admin')).toBe(false);
		expect(isSafeUrl('http://localhost:3000')).toBe(false);
		expect(isSafeUrl('http://10.0.0.1/internal')).toBe(false);
	});

	it('returns false for non-HTTP protocols', () => {
		expect(isSafeUrl('ftp://example.com')).toBe(false);
		expect(isSafeUrl('file:///etc/passwd')).toBe(false);
	});

	it('returns false for invalid URLs', () => {
		expect(isSafeUrl('not-a-url')).toBe(false);
	});
});

describe('escapeXml', () => {
	it('escapes ampersands', () => {
		expect(escapeXml('a & b')).toBe('a &amp; b');
	});

	it('escapes angle brackets', () => {
		expect(escapeXml('<tag>')).toBe('&lt;tag&gt;');
	});

	it('escapes quotes', () => {
		expect(escapeXml('"hello" & \'world\'')).toBe('&quot;hello&quot; &amp; &apos;world&apos;');
	});

	it('handles empty strings', () => {
		expect(escapeXml('')).toBe('');
	});

	it('escapes all special characters together', () => {
		expect(escapeXml('<>&"\'')).toBe('&lt;&gt;&amp;&quot;&apos;');
	});
});

describe('computeNextCheckAt', () => {
	it('returns an ISO timestamp in the future', () => {
		const now = new Date('2026-01-01T00:00:00Z');
		const result = computeNextCheckAt('healthy', 0, now);
		const next = new Date(result);
		expect(next.getTime()).toBeGreaterThan(now.getTime());
	});

	it('schedules pending feeds within 1 hour', () => {
		const now = new Date('2026-01-01T00:00:00Z');
		const result = computeNextCheckAt('pending', 0, now);
		const next = new Date(result);
		const diffHours = (next.getTime() - now.getTime()) / 3_600_000;
		expect(diffHours).toBeCloseTo(1, 0);
	});

	it('schedules healthy feeds between 6-12 hours', () => {
		const now = new Date('2026-01-01T00:00:00Z');
		const result = computeNextCheckAt('healthy', 0, now);
		const next = new Date(result);
		const diffHours = (next.getTime() - now.getTime()) / 3_600_000;
		expect(diffHours).toBeGreaterThanOrEqual(6);
		expect(diffHours).toBeLessThanOrEqual(12);
	});

	it('schedules first failure after 1 hour', () => {
		const now = new Date('2026-01-01T00:00:00Z');
		const result = computeNextCheckAt('failing', 1, now);
		const next = new Date(result);
		const diffHours = (next.getTime() - now.getTime()) / 3_600_000;
		expect(diffHours).toBeCloseTo(1, 0);
	});

	it('schedules repeated failures after 6 hours then daily', () => {
		const now = new Date('2026-01-01T00:00:00Z');
		const r2 = new Date(computeNextCheckAt('failing', 2, now));
		const r4 = new Date(computeNextCheckAt('failing', 4, now));
		expect((r2.getTime() - now.getTime()) / 3_600_000).toBeCloseTo(6, 0);
		expect((r4.getTime() - now.getTime()) / 3_600_000).toBeCloseTo(24, 0);
	});

	it('schedules badge_missing daily', () => {
		const now = new Date('2026-01-01T00:00:00Z');
		const result = computeNextCheckAt('badge_missing', 0, now);
		const next = new Date(result);
		expect((next.getTime() - now.getTime()) / 3_600_000).toBeCloseTo(24, 0);
	});

	it('schedules blocked between 3-7 days', () => {
		const now = new Date('2026-01-01T00:00:00Z');
		const result = computeNextCheckAt('blocked', 0, now);
		const next = new Date(result);
		const diffHours = (next.getTime() - now.getTime()) / 3_600_000;
		expect(diffHours).toBeGreaterThanOrEqual(72);
		expect(diffHours).toBeLessThanOrEqual(168);
	});
});

describe('shouldRemoveForFailures', () => {
	it('returns true after 21 days of failures', () => {
		const lastSuccess = new Date('2026-01-01T00:00:00Z');
		const now = new Date('2026-01-22T00:00:00Z');
		expect(shouldRemoveForFailures(5, lastSuccess.toISOString(), now)).toBe(true);
	});

	it('returns false before 21 days', () => {
		const lastSuccess = new Date('2026-01-01T00:00:00Z');
		const now = new Date('2026-01-20T00:00:00Z');
		expect(shouldRemoveForFailures(5, lastSuccess.toISOString(), now)).toBe(false);
	});

	it('returns false when no last success', () => {
		expect(shouldRemoveForFailures(5, null)).toBe(false);
	});

	it('returns false when failure count is 0', () => {
		const lastSuccess = new Date('2026-01-01T00:00:00Z');
		const now = new Date('2026-02-01T00:00:00Z');
		expect(shouldRemoveForFailures(0, lastSuccess.toISOString(), now)).toBe(false);
	});
});

describe('shouldRemoveForMissingBadge', () => {
	it('returns true after 7 days of missing badge', () => {
		const missingSince = new Date('2026-01-01T00:00:00Z');
		const now = new Date('2026-01-08T00:00:00Z');
		expect(shouldRemoveForMissingBadge(missingSince.toISOString(), 0, now)).toBe(true);
	});

	it('returns false before 7 days', () => {
		const missingSince = new Date('2026-01-01T00:00:00Z');
		const now = new Date('2026-01-06T00:00:00Z');
		expect(shouldRemoveForMissingBadge(missingSince.toISOString(), 0, now)).toBe(false);
	});

	it('returns false when badge is present', () => {
		const missingSince = new Date('2026-01-01T00:00:00Z');
		const now = new Date('2026-02-01T00:00:00Z');
		expect(shouldRemoveForMissingBadge(missingSince.toISOString(), 1, now)).toBe(false);
	});

	it('returns false when no missing since date', () => {
		expect(shouldRemoveForMissingBadge(null, 0)).toBe(false);
	});
});

describe('isoNow', () => {
	it('returns a valid ISO string', () => {
		const result = isoNow();
		expect(() => new Date(result)).not.toThrow();
		expect(new Date(result).getTime()).toBeLessThanOrEqual(Date.now());
	});
});