import type { D1Database } from '$lib/server/comments';
import { isoNow, isSafeUrl } from './utils';

export const SUBSCRIPTION_TTL_HOURS = 24;
const FEED_URL = 'https://bufu.link/rss.xml';

export type RssCloudSubscription = {
	id: number;
	notify_procedure: string;
	protocol: string;
	url: string;
	domain: string | null;
	port: number | null;
	path: string | null;
	registered_at: string;
	expires_at: string;
};

export type RegistrationParams = {
	notifyProcedure: string;
	port?: string;
	path?: string;
	protocol: string;
	url: string;
	domain?: string;
};

export function validateRegistrationParams(params: RegistrationParams): string[] {
	const errors: string[] = [];

	if (!params.notifyProcedure || typeof params.notifyProcedure !== 'string') {
		errors.push('notifyProcedure is required');
	}

	const validProtocols = ['xml-rpc', 'soap', 'https-post', 'http-post'];
	if (!params.protocol || !validProtocols.includes(params.protocol)) {
		errors.push(`protocol must be one of: ${validProtocols.join(', ')}`);
	}

	if (!params.url || typeof params.url !== 'string') {
		errors.push('url is required');
	} else if (!isSafeUrl(params.url)) {
		errors.push('url must be a valid public HTTP(S) URL');
	}

	if (params.path && typeof params.path !== 'string') {
		errors.push('path must be a string');
	}

	if (params.port) {
		const portNum = parseInt(params.port, 10);
		if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
			errors.push('port must be a valid port number (1-65535)');
		}
	}

	return errors;
}

export async function registerSubscription(
	db: D1Database,
	params: RegistrationParams
): Promise<{ success: boolean; flError: boolean; message: string }> {
	const errors = validateRegistrationParams(params);
	if (errors.length > 0) {
		return { success: false, flError: true, message: errors.join('; ') };
	}

	const now = isoNow();
	const expiresAt = new Date(Date.now() + SUBSCRIPTION_TTL_HOURS * 3600_000).toISOString();

	await db
		.prepare(
			`DELETE FROM rsscloud_subscriptions WHERE url = ?1 AND notify_procedure = ?2`
		)
		.bind(params.url, params.notifyProcedure)
		.run();

	const result = await db
		.prepare(
			`INSERT INTO rsscloud_subscriptions
			 (notify_procedure, protocol, url, domain, port, path, registered_at, expires_at)
			 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
		)
		.bind(
			params.notifyProcedure,
			params.protocol,
			params.url,
			params.domain ?? null,
			params.port ? parseInt(params.port, 10) : null,
			params.path ?? null,
			now,
			expiresAt
		)
		.run();

	if (!result.success) {
		return { success: false, flError: true, message: result.error || 'Database error' };
	}

	return { success: true, flError: false, message: 'Subscribed successfully' };
}

export async function pingSubscribers(
	db: D1Database
): Promise<{ notified: number; failed: number }> {
	const now = isoNow();

	const result = await db
		.prepare(
			`SELECT * FROM rsscloud_subscriptions
			 WHERE expires_at > ?1
			 ORDER BY registered_at ASC`
		)
		.bind(now)
		.all<RssCloudSubscription>();

	if (!result.success || result.results.length === 0) {
		return { notified: 0, failed: 0 };
	}

	let notified = 0;
	let failed = 0;

	for (const sub of result.results) {
		try {
			const ok = await notifySubscriber(sub);
			if (ok) {
				notified++;
			} else {
				failed++;
			}
		} catch {
			failed++;
		}
	}

	return { notified, failed };
}

async function notifySubscriber(sub: RssCloudSubscription): Promise<boolean> {
	if (sub.protocol === 'https-post' || sub.protocol === 'http-post') {
		return notifyViaHttpPost(sub);
	}

	if (sub.protocol === 'xml-rpc') {
		return notifyViaXmlRpc(sub);
	}

	if (sub.protocol === 'soap') {
		return notifyViaSoap(sub);
	}

	return false;
}

async function notifyViaHttpPost(sub: RssCloudSubscription): Promise<boolean> {
	const targetUrl = buildNotificationUrl(sub);
	if (!targetUrl || !isSafeUrl(targetUrl)) return false;

	try {
		const response = await fetch(targetUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: `url=${encodeURIComponent(FEED_URL)}`
		});
		return response.ok;
	} catch {
		return false;
	}
}

async function notifyViaXmlRpc(sub: RssCloudSubscription): Promise<boolean> {
	const targetUrl = buildNotificationUrl(sub);
	if (!targetUrl || !isSafeUrl(targetUrl)) return false;

	const xml = `<?xml version="1.0"?>
<methodCall>
  <methodName>${escapeXml(sub.notify_procedure)}</methodName>
  <params>
    <param><value><string>${FEED_URL}</string></value></param>
  </params>
</methodCall>`;

	try {
		const response = await fetch(targetUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'text/xml' },
			body: xml
		});
		return response.ok;
	} catch {
		return false;
	}
}

async function notifyViaSoap(sub: RssCloudSubscription): Promise<boolean> {
	const targetUrl = buildNotificationUrl(sub);
	if (!targetUrl || !isSafeUrl(targetUrl)) return false;

	const xml = `<?xml version="1.0"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <${escapeXml(sub.notify_procedure)}>
      <url>${FEED_URL}</url>
    </${escapeXml(sub.notify_procedure)}>
  </soap:Body>
</soap:Envelope>`;

	try {
		const response = await fetch(targetUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'text/xml' },
			body: xml
		});
		return response.ok;
	} catch {
		return false;
	}
}

function buildNotificationUrl(sub: RssCloudSubscription): string | null {
	const protocol = sub.protocol === 'http-post' ? 'http' : 'https';
	const domain = sub.domain;
	if (!domain) return null;

	const port = sub.port ? `:${sub.port}` : '';
	const path = sub.path || '/RPC2';

	return `${protocol}://${domain}${port}${path}`;
}

function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

export async function cleanupExpiredSubscriptions(db: D1Database): Promise<number> {
	const now = isoNow();
	const result = await db
		.prepare(`DELETE FROM rsscloud_subscriptions WHERE expires_at <= ?1`)
		.bind(now)
		.run();

	return result.success ? 1 : 0;
}