import type { RequestHandler } from './$types';
import { escapeXml } from '$lib/server/feeds/utils';
import type { FeedMember } from '$lib/server/feeds/types';
import type { D1Database } from '$lib/server/comments';

export const GET: RequestHandler = async ({ platform }) => {
	const db = platform?.env?.DB as D1Database | undefined;

	if (!db) {
		return new Response('Database not configured', { status: 500 });
	}

	const result = await db
		.prepare(
			`SELECT * FROM feed_members
			 WHERE removed_at IS NULL
			 ORDER BY datetime(added_at) DESC`
		)
		.all<FeedMember>();

	if (!result.success) {
		return new Response('Failed to query members', { status: 500 });
	}

	const outlines = result.results
		.filter((m) => m.feed_url)
		.map((m) => {
			const title = escapeXml(m.title || m.site_url);
			const htmlUrl = escapeXml(m.site_url);
			const xmlUrl = escapeXml(m.feed_url!);
			return `  <outline type="rss" text="${title}" title="${title}" htmlUrl="${htmlUrl}" xmlUrl="${xmlUrl}" />`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head>
    <title>The Pond Subscriptions</title>
    <dateCreated>${new Date().toUTCString()}</dateCreated>
    <ownerName>The Pond</ownerName>
    <ownerEmail>pedro@bufu.link</ownerEmail>
  </head>
  <body>
${outlines}
  </body>
</opml>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'text/x-opml; charset=utf-8',
			'Content-Disposition': 'inline; filename="the-pond-subscriptions.opml"',
			'Cache-Control': 'public, max-age=300'
		}
	});
};