import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { registerSubscription, type RegistrationParams } from '$lib/server/feeds/rsscloud';
import type { D1Database } from '$lib/server/comments';

function getDb(platform: App.Platform | undefined): D1Database {
	const db = platform?.env?.DB;
	if (!db) {
		throw json({ flError: true, message: 'Database not configured' }, { status: 500 });
	}
	return db as D1Database;
}

export const GET: RequestHandler = async ({ url }) => {
	return json({
		protocol: 'https-post',
		endpoint: 'https://bufu.link/RPC2',
		feedUrl: 'https://bufu.link/rss.xml',
		notifyProcedure: 'rssCloud.notify',
		instructions: 'Send a POST request with notifyProcedure, protocol, url, and optionally domain, port, path parameters to register for push notifications.'
	});
};

export const POST: RequestHandler = async ({ request, platform, url }) => {
	const db = getDb(platform);
	const contentType = request.headers.get('content-type') || '';

	if (contentType.includes('text/xml') || contentType.includes('application/xml')) {
		return handleXmlRpc(db, request);
	}

	return handleFormPost(db, request);
};

async function handleFormPost(db: D1Database, request: Request): Promise<Response> {
	let params: Record<string, string>;

	const contentType = request.headers.get('content-type') || '';

	if (contentType.includes('application/json')) {
		const body = await request.json().catch(() => ({}));
		params = {};
		for (const key of ['notifyProcedure', 'port', 'path', 'protocol', 'url', 'domain']) {
			if (typeof body?.[key] === 'string') {
				params[key] = body[key];
			}
		}
	} else {
		const formData = await request.formData().catch(() => new FormData());
		params = {};
		for (const key of ['notifyProcedure', 'port', 'path', 'protocol', 'url', 'domain']) {
			const val = formData.get(key);
			if (typeof val === 'string') {
				params[key] = val;
			}
		}
	}

	const result = await registerSubscription(db, {
		notifyProcedure: params.notifyProcedure,
		port: params.port,
		path: params.path,
		protocol: params.protocol,
		url: params.url,
		domain: params.domain
	});

	return json(result, { status: result.success ? 200 : 400 });
}

async function handleXmlRpc(db: D1Database, request: Request): Promise<Response> {
	const xml = await request.text();

	const methodMatch = xml.match(/<methodName>([^<]+)<\/methodName>/);
	const methodName = methodMatch?.[1]?.trim();

	if (methodName !== 'rssCloud.notify' && methodName !== 'cloud.notify') {
		return xmlRpcResponse(false, 'Unknown method. Expected rssCloud.notify or cloud.notify');
	}

	const stringParams = [...xml.matchAll(/<string>([^<]*)<\/string>/g)].map((m) => m[1]);

	if (stringParams.length === 0) {
		return xmlRpcResponse(false, 'Missing url parameter');
	}

	const subscriberUrl = stringParams[0];

	const protocolMatch = xml.match(/<protocol>([^<]+)<\/protocol>/);
	const procedureMatch = xml.match(/<notifyProcedure>([^<]+)<\/notifyProcedure>/);
	const domainMatch = xml.match(/<domain>([^<]+)<\/domain>/);
	const portMatch = xml.match(/<port>([^<]+)<\/port>/);
	const pathMatch = xml.match(/<path>([^<]+)<\/path>/);

	const result = await registerSubscription(db, {
		notifyProcedure: procedureMatch?.[1] || methodName,
		protocol: protocolMatch?.[1] || 'xml-rpc',
		url: subscriberUrl,
		domain: domainMatch?.[1],
		port: portMatch?.[1],
		path: pathMatch?.[1]
	});

	return xmlRpcResponse(result.success, result.message);
}

function xmlRpcResponse(success: boolean, message: string): Response {
	const xml = `<?xml version="1.0"?>
<methodResponse>
  <params>
    <param>
      <value>
        <struct>
          <member>
            <name>flError</name>
            <value><boolean>${success ? 0 : 1}</boolean></value>
          </member>
          <member>
            <name>message</name>
            <value><string>${escapeXml(message)}</string></value>
          </member>
        </struct>
      </value>
    </param>
  </params>
</methodResponse>`;

	return new Response(xml, {
		status: success ? 200 : 400,
		headers: { 'Content-Type': 'text/xml; charset=utf-8' }
	});
}

function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}