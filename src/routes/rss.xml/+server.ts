import type { RequestHandler } from '@sveltejs/kit';
import { getArticles, getArticle } from '$lib/server/articles';
import { escapeXml } from '$lib/server/feeds/utils';

const SITE_URL = 'https://bufu.link';
const FEED_URL = `${SITE_URL}/rss.xml`;
const RPC2_URL = `${SITE_URL}/RPC2`;
const OPML_URL = `${SITE_URL}/feeds/opml.xml`;

export const GET: RequestHandler = async () => {
	const articleSummaries = getArticles(undefined, 'en');

	const now = new Date();
	const localTime = now.toLocaleString('en-US', {
		dateStyle: 'medium',
		timeStyle: 'short'
	});

	const items = await Promise.all(
		articleSummaries.map(async (summary) => {
			const article = await getArticle(summary.slug);
			const htmlContent = article?.html ?? '';
			const markdownBody = article?.markdownBody ?? '';
			return `
    <item>
      <title>${escapeXml(summary.title)}</title>
      <link>${SITE_URL}/articles/${summary.slug}</link>
      <guid>${SITE_URL}/articles/${summary.slug}</guid>
      <pubDate>${new Date(summary.date).toUTCString()}</pubDate>
      ${summary.excerpt ? `<description>${escapeXml(summary.excerpt)}</description>` : ''}
      <content:encoded><![CDATA[${htmlContent}]]></content:encoded>
      <source:markdown><![CDATA[${markdownBody}]]></source:markdown>
    </item>`;
		})
	);

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:source="http://source.scripting.com/">
  <channel>
    <title>The Pond</title>
    <link>${SITE_URL}</link>
    <description>Articles on open source software, music, self-hosting, and computer science wizardry</description>
    <language>en</language>
    <image>
      <url>${SITE_URL}/favicon-32x32.png</url>
      <title>The Pond</title>
      <link>${SITE_URL}</link>
    </image>
    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml"/>
    <cloud domain="bufu.link" port="443" path="/RPC2" registerProcedure="rssCloud.notify" protocol="https-post"/>
    <source:self>${FEED_URL}</source:self>
    <source:cloud>${RPC2_URL}</source:cloud>
    <source:account service="github">pedrohba1</source:account>
    <source:account service="email">pedro@bufu.link</source:account>
    <source:subscriptionList url="${OPML_URL}">follows</source:subscriptionList>
    <source:blogroll>${OPML_URL}</source:blogroll>
    <source:localTime>${escapeXml(localTime)}</source:localTime>
    <lastBuildDate>${now.toUTCString()}</lastBuildDate>${items.join('')}
  </channel>
</rss>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'max-age=0, s-maxage=3600'
		}
	});
};