import type { RequestHandler } from '@sveltejs/kit';
import { getArticles, getArticle } from '$lib/server/articles';
import { escapeXml } from '$lib/server/feeds/utils';

export const GET: RequestHandler = async () => {
	const articleSummaries = getArticles(undefined, 'en');

	const items = await Promise.all(
		articleSummaries.map(async (summary) => {
			const article = await getArticle(summary.slug);
			const htmlContent = article?.html ?? '';
			const sourceTag = summary.sourceUrl
				? `<source:source url="${escapeXml(summary.sourceUrl)}"${summary.sourceTitle ? ` title="${escapeXml(summary.sourceTitle)}"` : ''}/>`
				: '';
			return `
    <item>
      <title>${escapeXml(summary.title)}</title>
      <link>https://bufu.link/articles/${summary.slug}</link>
      <guid>https://bufu.link/articles/${summary.slug}</guid>
      <pubDate>${new Date(summary.date).toUTCString()}</pubDate>
      ${summary.excerpt ? `<description>${escapeXml(summary.excerpt)}</description>` : ''}
      <content:encoded><![CDATA[${htmlContent}]]></content:encoded>
      ${sourceTag}
    </item>`;
		})
	);

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:source="http://source.scripting.com/">
  <channel>
    <title>The Pond</title>
    <link>https://bufu.link</link>
    <description>Articles on open source software, music, self-hosting, and computer science wizardry</description>
    <language>en</language>
    <image>
      <url>https://bufu.link/favicon-32x32.png</url>
      <title>The Pond</title>
      <link>https://bufu.link</link>
    </image>
    <atom:link href="https://bufu.link/rss.xml" rel="self" type="application/rss+xml"/>
    <cloud domain="bufu.link" port="443" path="/RPC2" registerProcedure="rssCloud.notify" protocol="https-post"/>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>${items.join('')}
  </channel>
</rss>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'max-age=0, s-maxage=3600'
		}
	});
};

