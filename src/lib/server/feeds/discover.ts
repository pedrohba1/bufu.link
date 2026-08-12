import * as cheerio from 'cheerio';
import { FetchError, fetchHtml, fetchFeed } from './fetch';
import { isValidFeedXml, parseFeedXml } from './parse';
import { normalizeUrl } from './utils';
import type { FeedDiscoveryResult } from './types';

const FEED_LINK_TYPES = [
	'application/rss+xml',
	'application/atom+xml',
	'application/xml',
	'text/xml'
];

const FEED_PATHS = [
	'/rss.xml',
	'/feed.xml',
	'/feed',
	'/atom.xml',
	'/index.xml',
	'/rss'
];

export class DiscoveryError extends Error {
	constructor(
		message: string,
		public readonly code:
			| 'unsafe_url'
			| 'fetch_failed'
			| 'no_feed_link'
			| 'invalid_feed'
			| 'no_feed_found',
		public readonly httpStatus?: number
	) {
		super(message);
		this.name = 'DiscoveryError';
	}
}

export async function discoverFeed(
	siteUrl: string
): Promise<FeedDiscoveryResult> {
	let normalizedUrl: string;
	try {
		normalizedUrl = normalizeUrl(siteUrl);
	} catch {
		throw new DiscoveryError(`Invalid URL: ${siteUrl}`, 'unsafe_url');
	}

	let html: string;
	let finalSiteUrl: string;
	let siteHttpStatus: number;

	try {
		const result = await fetchHtml(normalizedUrl);
		html = result.html;
		finalSiteUrl = result.finalUrl;
		siteHttpStatus = result.httpStatus;
	} catch (cause) {
		if (cause instanceof FetchError) {
			throw new DiscoveryError(
				`Failed to fetch site: ${cause.message}`,
				cause.code === 'unsafe_url' ? 'unsafe_url' : 'fetch_failed',
				cause.httpStatus
			);
		}
		throw new DiscoveryError(
			`Failed to fetch site: ${cause instanceof Error ? cause.message : String(cause)}`,
			'fetch_failed'
		);
	}

	const feedUrlFromHtml = extractFeedLink(html, finalSiteUrl);

	const feedUrls = feedUrlFromHtml
		? [feedUrlFromHtml]
		: await tryFallbackPaths(finalSiteUrl);

	if (feedUrls.length === 0) {
		throw new DiscoveryError(
			`No feed link found in ${finalSiteUrl} and no fallback feeds discovered`,
			'no_feed_found'
		);
	}

	let lastError: DiscoveryError | null = null;

	for (const feedUrl of feedUrls) {
		try {
			const feedResult = await fetchFeed(feedUrl);
			if (!isValidFeedXml(feedResult.xml)) {
				lastError = new DiscoveryError(
					`Feed at ${feedUrl} does not appear to be valid XML`,
					'invalid_feed'
				);
				continue;
			}

			const parsed = parseFeedXml(feedResult.xml);
			if (!parsed) {
				lastError = new DiscoveryError(
					`Feed at ${feedUrl} could not be parsed`,
					'invalid_feed'
				);
				continue;
			}

			return {
				siteUrl: finalSiteUrl,
				feedUrl: feedResult.finalUrl || feedUrl,
				title: parsed.title,
				description: parsed.description,
				hasSourceNamespace: parsed.hasSourceNamespace,
				hasRssCloud: parsed.hasRssCloud,
				rssCloud: parsed.rssCloud
			};
		} catch (cause) {
			if (cause instanceof FetchError) {
				lastError = new DiscoveryError(
					`Failed to fetch feed: ${cause.message}`,
					'fetch_failed',
					cause.httpStatus
				);
				continue;
			}
			lastError = new DiscoveryError(
				`Unexpected error: ${cause instanceof Error ? cause.message : String(cause)}`,
				'fetch_failed'
			);
		}
	}

	throw lastError || new DiscoveryError('No feed could be discovered', 'no_feed_found');
}

function extractFeedLink(html: string, baseUrl: string): string | null {
	const $ = cheerio.load(html);
	let feedUrl: string | null = null;

	$('link[rel="alternate"]').each(function () {
		const type = $(this).attr('type');
		const href = $(this).attr('href');
		if (!type || !href) return;

		const normalizedType = type.toLowerCase().trim();
		if (!FEED_LINK_TYPES.includes(normalizedType)) return;

		feedUrl = resolveUrl(baseUrl, href);
		return false;
	});

	if (feedUrl) return feedUrl;

	$('link[rel="feed"], link[rel="alternate feed"]').each(function () {
		const href = $(this).attr('href');
		if (href) {
			feedUrl = resolveUrl(baseUrl, href);
			return false;
		}
	});

	return feedUrl;
}

async function tryFallbackPaths(baseUrl: string): Promise<string[]> {
	const results: string[] = [];
	const base = new URL(baseUrl);

	for (const path of FEED_PATHS) {
		const candidate = new URL(path, base).href;
		try {
			const response = await fetchFeed(candidate);
			if (isValidFeedXml(response.xml)) {
				results.push(response.finalUrl || candidate);
				break;
			}
		} catch {
			continue;
		}
	}

	return results;
}

function resolveUrl(base: string, relative: string): string {
	try {
		return new URL(relative, base).href;
	} catch {
		return relative.startsWith('http') ? relative : `${base}${relative}`;
	}
}