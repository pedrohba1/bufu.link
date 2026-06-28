import type { RequestHandler } from '@sveltejs/kit';
import { getArticles } from '$lib/server/articles';

export const GET: RequestHandler = async () => {
	const articles = getArticles(undefined, 'en');

	const items = articles
		.map(
			(article) => `
    <item>
      <title>${escapeXml(article.title)}</title>
      <link>https://bufu.link/articles/${article.slug}</link>
      <guid>https://bufu.link/articles/${article.slug}</guid>
      <pubDate>${new Date(article.date).toUTCString()}</pubDate>
      ${article.excerpt ? `<description>${escapeXml(article.excerpt)}</description>` : ''}
    </item>`
		)
		.join('');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>The Pond</title>
    <link>https://bufu.link</link>
    <description>Articles on open source software, music, self-hosting, and computer science wizardry</description>
    <language>en</language>
    <atom:link href="https://bufu.link/rss.xml" rel="self" type="application/rss+xml"/>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>${items}
  </channel>
</rss>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'max-age=0, s-maxage=3600'
		}
	});
};

function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}