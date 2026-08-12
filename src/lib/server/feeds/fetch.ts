import { isSafeUrl, normalizeUrl } from './utils';

type FetchOptions = {
	timeoutMs?: number;
	headers?: Record<string, string>;
};

const DEFAULT_TIMEOUT_MS = 15_000;

const HTML_ACCEPT =
	'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8';
const FEED_ACCEPT =
	'application/rss+xml,application/atom+xml,application/xml,text/xml;q=0.9,*/*;q=0.8';

export class FetchError extends Error {
	constructor(
		message: string,
		public readonly code: 'timeout' | 'network' | 'unsafe_url' | 'http_error',
		public readonly httpStatus?: number
	) {
		super(message);
		this.name = 'FetchError';
	}
}

export async function fetchWithTimeout(
	url: string,
	options: FetchOptions = {}
): Promise<Response> {
	const { timeoutMs = DEFAULT_TIMEOUT_MS, headers = {} } = options;

	if (!isSafeUrl(url)) {
		throw new FetchError(`Unsafe URL blocked: ${url}`, 'unsafe_url');
	}

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);

	try {
		const response = await fetch(url, {
			signal: controller.signal,
			redirect: 'follow',
			headers: {
				'User-Agent': 'ThePond-FeedChecker/1.0 (https://bufu.link)',
				...headers
			}
		});
		return response;
	} catch (cause) {
		if (cause instanceof DOMException && cause.name === 'AbortError') {
			throw new FetchError(`Request timed out after ${timeoutMs}ms: ${url}`, 'timeout');
		}
		const message = cause instanceof Error ? cause.message : String(cause);
		throw new FetchError(`Network error fetching ${url}: ${message}`, 'network');
	} finally {
		clearTimeout(timer);
	}
}

export async function fetchHtml(
	url: string,
	timeoutMs?: number
): Promise<{ html: string; finalUrl: string; httpStatus: number }> {
	const safeUrl = normalizeUrl(url);

	const response = await fetchWithTimeout(safeUrl, {
		timeoutMs,
		headers: { Accept: HTML_ACCEPT }
	});

	if (!response.ok) {
		throw new FetchError(
			`HTTP ${response.status} fetching ${safeUrl}`,
			'http_error',
			response.status
		);
	}

	const html = await response.text();
	const finalUrl = response.url || safeUrl;

	return { html, finalUrl, httpStatus: response.status };
}

export async function fetchFeed(
	url: string,
	timeoutMs?: number
): Promise<{ xml: string; finalUrl: string; httpStatus: number }> {
	const safeUrl = normalizeUrl(url);

	const response = await fetchWithTimeout(safeUrl, {
		timeoutMs,
		headers: { Accept: FEED_ACCEPT }
	});

	if (!response.ok) {
		throw new FetchError(
			`HTTP ${response.status} fetching feed ${safeUrl}`,
			'http_error',
			response.status
		);
	}

	const xml = await response.text();
	const finalUrl = response.url || safeUrl;

	return { xml, finalUrl, httpStatus: response.status };
}

export async function fetchWithRedirectHandling(
	url: string,
	options: FetchOptions = {}
): Promise<Response> {
	const safeUrl = normalizeUrl(url);
	return fetchWithTimeout(safeUrl, options);
}