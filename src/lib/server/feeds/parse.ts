import { XMLParser } from 'fast-xml-parser';
import type { ParsedFeed } from './types';

const SOURCE_NS = 'http://source.scripting.com/';

const RSS_NAMESPACES = [
	'http://purl.org/rss/1.0/',
	'http://purl.org/rss/1.0/modules/rss/',
	'http://purl.org/net/rss1.0#'
];

const ATNS_NS = 'http://www.w3.org/2005/Atom';
const RDF_NS = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';

const parser = new XMLParser({
	ignoreAttributes: false,
	attributeNamePrefix: '@_',
	textNodeName: '#text',
	allowBooleanAttributes: true,
	parseTagValue: false,
	parseAttributeValue: false,
	trimValues: true,
	processEntities: true,
	htmlEntities: true
});

export function parseFeedXml(xml: string): ParsedFeed | null {
	let parsed: unknown;
	try {
		parsed = parser.parse(xml);
	} catch {
		return null;
	}

	if (!parsed || typeof parsed !== 'object') return null;

	const isRss = hasProperty(parsed, 'rss') || hasProperty(parsed, 'channel');
	const isAtom = hasProperty(parsed, 'feed');
	const isRdf = hasProperty(parsed, 'rdf:RDF') || hasRdfNamespace(parsed);

	if (isRss) return parseRss(parsed, xml);
	if (isAtom) return parseAtom(parsed);
	if (isRdf) return parseRdf(parsed, xml);

	if (hasProperty(parsed, 'rss')) return parseRss(parsed, xml);
	if (hasProperty(parsed, 'feed')) return parseAtom(parsed);
	if (hasProperty(parsed, 'rdf:RDF')) return parseRdf(parsed, xml);

	return null;
}

function parseRss(doc: unknown, xml: string): ParsedFeed | null {
	const rss = getProp(doc, 'rss');
	const channel = rss ? getProp(rss, 'channel') : getProp(doc, 'channel');
	if (!channel) return null;

	const title = getText(channel, 'title');
	const description = getText(channel, 'description');
	let siteUrl = getText(channel, 'link');

	const feedUrl = resolveAlternateLink(channel) || '';

	if (siteUrl && !siteUrl.startsWith('http')) {
		const htmlLink = getText(channel, 'link');
		if (htmlLink?.startsWith('http')) siteUrl = htmlLink;
	}

	const hasSourceNamespace = detectSourceNamespace(xml);
	const rssCloudResult = detectRssCloud(channel);

	return {
		title: title || null,
		description: description || null,
		siteUrl: siteUrl || null,
		feedUrl,
		hasSourceNamespace,
		hasRssCloud: rssCloudResult.hasRssCloud,
		rssCloud: rssCloudResult.hasRssCloud
			? {
					domain: rssCloudResult.domain,
					port: rssCloudResult.port,
					path: rssCloudResult.path,
					protocol: rssCloudResult.protocol
				}
			: null
	};
}

function parseAtom(doc: unknown): ParsedFeed | null {
	const feed = getProp(doc, 'feed');
	if (!feed) return null;

	const title = getText(feed, 'title');
	const subtitle = getText(feed, 'subtitle');

	let siteUrl = '';
	let feedUrl = '';

	const links = toArray(getProp(feed, 'link'));
	for (const link of links) {
		if (typeof link !== 'object' || !link) continue;
		const rel = getAttr(link, 'rel');
		const type = getAttr(link, 'type');
		const href = getAttr(link, 'href');
		if (rel === 'alternate' && href) {
			siteUrl = href;
		} else if (rel === 'self' && href) {
			feedUrl = href;
		}
	}

	if (!siteUrl) siteUrl = getText(feed, 'link') || '';
	if (!feedUrl) feedUrl = '';

	return {
		title: title || null,
		description: subtitle || null,
		siteUrl: siteUrl || null,
		feedUrl,
		hasSourceNamespace: false,
		hasRssCloud: false,
		rssCloud: null
	};
}

function parseRdf(doc: unknown, xml: string): ParsedFeed | null {
	const rdf = getProp(doc, 'rdf:RDF') || getProp(doc, 'RDF');
	if (!rdf) return null;

	const channel = getProp(rdf, 'channel');
	const title = channel ? getText(channel, 'title') : null;
	const description = channel ? getText(channel, 'description') : null;
	const siteUrl = channel ? getText(channel, 'link') : null;

	return {
		title: title || null,
		description: description || null,
		siteUrl: siteUrl || null,
		feedUrl: '',
		hasSourceNamespace: detectSourceNamespace(xml),
		hasRssCloud: false,
		rssCloud: null
	};
}

export function detectSourceNamespace(xml: string): boolean {
	const nsPattern = /\sxmlns(?::[a-zA-Z0-9_-]+)?\s*=\s*["']([^"']+)["']/g;
	let match: RegExpExecArray | null;
	while ((match = nsPattern.exec(xml)) !== null) {
		const nsUri = match[1];
		if (nsUri === SOURCE_NS) return true;
	}
	return false;
}

type RssCloudResult = {
	hasRssCloud: boolean;
	domain: string | null;
	port: number | null;
	path: string | null;
	protocol: string | null;
};

export function detectRssCloud(channel: unknown): RssCloudResult {
	const cloud = getProp(channel, 'cloud');
	if (!cloud || typeof cloud !== 'object') {
		return { hasRssCloud: false, domain: null, port: null, path: null, protocol: null };
	}

	const domain = getAttr(cloud, 'domain') || getText(cloud, 'domain');
	const portRaw = getAttr(cloud, 'port') || getText(cloud, 'port');
	const path = getAttr(cloud, 'path') || getText(cloud, 'path');
	const protocol = getAttr(cloud, 'protocol') || getText(cloud, 'protocol');

	if (!domain) {
		return { hasRssCloud: false, domain: null, port: null, path: null, protocol: null };
	}

	return {
		hasRssCloud: true,
		domain,
		port: portRaw ? parseInt(portRaw, 10) : null,
		path: path || null,
		protocol: protocol || null
	};
}

function resolveAlternateLink(channel: unknown): string | null {
	const links = toArray(getProp(channel, 'link'));
	for (const link of links) {
		if (typeof link === 'string' && link.startsWith('http')) return link;
		if (typeof link === 'object' && link) {
			const rel = getAttr(link, 'rel');
			const href = getAttr(link, 'href');
			if (href && href.startsWith('http')) {
				if (!rel || rel === 'alternate') return href;
			}
		}
	}
	return null;
}

function hasProperty(obj: unknown, key: string): boolean {
	return typeof obj === 'object' && obj !== null && key in obj;
}

function getProp(obj: unknown, key: string): unknown {
	if (typeof obj === 'object' && obj !== null && key in obj) {
		return (obj as Record<string, unknown>)[key];
	}
	return undefined;
}

function getText(obj: unknown, key: string): string | null {
	const val = getProp(obj, key);
	if (val == null) return null;
	if (typeof val === 'string') return val;
	if (typeof val === 'object' && val !== null) {
		const text = getProp(val, '#text');
		if (typeof text === 'string') return text;
	}
	return String(val);
}

function getAttr(obj: unknown, name: string): string | null {
	if (typeof obj !== 'object' || obj === null) return null;
	const attrKey = `@_${name}`;
	const val = getProp(obj, attrKey);
	return typeof val === 'string' ? val : null;
}

function toArray(val: unknown): unknown[] {
	if (val == null) return [];
	if (Array.isArray(val)) return val;
	return [val];
}

function hasRdfNamespace(doc: unknown): boolean {
	if (typeof doc !== 'object' || doc === null) return false;
	const keys = Object.keys(doc as Record<string, unknown>);
	return keys.some((k) => k.startsWith('rdf:') || k === 'RDF');
}

export function isValidFeedXml(xml: string): boolean {
	const trimmed = xml.trimStart();
	if (trimmed.startsWith('<?xml')) return true;
	if (trimmed.startsWith('<rss')) return true;
	if (trimmed.startsWith('<feed')) return true;
	if (trimmed.startsWith('<rdf:RDF')) return true;
	if (trimmed.startsWith('<RDF')) return true;
	return false;
}