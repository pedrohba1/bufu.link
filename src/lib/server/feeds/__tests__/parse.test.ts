import { describe, it, expect } from 'vitest';
import { parseFeedXml, detectSourceNamespace, detectRssCloud, isValidFeedXml } from '../parse';

const RSS_SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Test Feed</title>
    <link>https://example.com</link>
    <description>A test RSS feed</description>
    <item>
      <title>Post 1</title>
      <link>https://example.com/post-1</link>
    </item>
  </channel>
</rss>`;

const RSS_WITH_CLOUD = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Cloud Feed</title>
    <link>https://example.com</link>
    <description>Feed with rssCloud</description>
    <cloud domain="rpc.example.com" port="80" path="/RPC2" registerProcedure="myCloud.notify" protocol="xml-rpc" />
  </channel>
</rss>`;

const RSS_WITH_SOURCE_NS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:source="http://source.scripting.com/">
  <channel>
    <title>Source NS Feed</title>
    <link>https://example.com</link>
    <description>Feed with source namespace</description>
  </channel>
</rss>`;

const RSS_WITH_SOURCE_NS_CUSTOM_PREFIX = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:foo="http://source.scripting.com/">
  <channel>
    <title>Custom Prefix Feed</title>
    <link>https://example.com</link>
    <description>Feed with source namespace using custom prefix</description>
  </channel>
</rss>`;

const ATOM_SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Atom Feed</title>
  <link rel="alternate" href="https://example.com" />
  <link rel="self" href="https://example.com/atom.xml" />
  <subtitle>An Atom feed</subtitle>
  <entry>
    <title>Entry 1</title>
  </entry>
</feed>`;

const RDF_SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
         xmlns="http://purl.org/rss/1.0/">
  <channel>
    <title>RDF Feed</title>
    <link>https://example.com</link>
    <description>An RDF feed</description>
  </channel>
</rdf:RDF>`;

const INVALID_XML = `<html><body>Not a feed</body></html>`;

describe('isValidFeedXml', () => {
	it('accepts XML prologue', () => {
		expect(isValidFeedXml('<?xml version="1.0"?><rss/>')).toBe(true);
	});

	it('accepts RSS root', () => {
		expect(isValidFeedXml('<rss version="2.0">')).toBe(true);
	});

	it('accepts Atom root', () => {
		expect(isValidFeedXml('<feed xmlns="http://www.w3.org/2005/Atom">')).toBe(true);
	});

	it('accepts RDF root', () => {
		expect(isValidFeedXml('<rdf:RDF>')).toBe(true);
	});

	it('rejects non-feed XML', () => {
		expect(isValidFeedXml('<html>')).toBe(false);
	});
});

describe('parseFeedXml', () => {
	it('parses RSS 2.0 feeds', () => {
		const result = parseFeedXml(RSS_SAMPLE);
		expect(result).not.toBeNull();
		expect(result!.title).toBe('Test Feed');
		expect(result!.description).toBe('A test RSS feed');
		expect(result!.siteUrl).toBe('https://example.com');
	});

	it('parses Atom feeds', () => {
		const result = parseFeedXml(ATOM_SAMPLE);
		expect(result).not.toBeNull();
		expect(result!.title).toBe('Atom Feed');
		expect(result!.description).toBe('An Atom feed');
		expect(result!.siteUrl).toBe('https://example.com');
		expect(result!.feedUrl).toBe('https://example.com/atom.xml');
	});

	it('parses RDF feeds', () => {
		const result = parseFeedXml(RDF_SAMPLE);
		expect(result).not.toBeNull();
		expect(result!.title).toBe('RDF Feed');
		expect(result!.description).toBe('An RDF feed');
		expect(result!.siteUrl).toBe('https://example.com');
	});

	it('returns null for invalid XML', () => {
		expect(parseFeedXml(INVALID_XML)).toBeNull();
	});

	it('returns null for empty string', () => {
		expect(parseFeedXml('')).toBeNull();
	});
});

describe('detectSourceNamespace', () => {
	it('detects source namespace with standard prefix', () => {
		expect(detectSourceNamespace(RSS_WITH_SOURCE_NS)).toBe(true);
	});

	it('detects source namespace with arbitrary prefix', () => {
		expect(detectSourceNamespace(RSS_WITH_SOURCE_NS_CUSTOM_PREFIX)).toBe(true);
	});

	it('does not detect source namespace when absent', () => {
		expect(detectSourceNamespace(RSS_SAMPLE)).toBe(false);
	});

	it('does not false-positive on substring matches', () => {
		const xml = `<?xml version="1.0"?>
<rss version="2.0" xmlns:foo="http://other.namespace.com/">
  <channel><title>Test</title></channel>
</rss>`;
		expect(detectSourceNamespace(xml)).toBe(false);
	});

	it('detects default namespace if it matches', () => {
		const xml = `<?xml version="1.0"?>
<rss version="2.0" xmlns="http://source.scripting.com/">
  <channel><title>Test</title></channel>
</rss>`;
		expect(detectSourceNamespace(xml)).toBe(true);
	});
});

describe('detectRssCloud', () => {
	it('detects cloud element with all attributes', () => {
		const parsed = parseFeedXml(RSS_WITH_CLOUD);
		expect(parsed).not.toBeNull();
		expect(parsed!.hasRssCloud).toBe(true);
		expect(parsed!.rssCloud).not.toBeNull();
		expect(parsed!.rssCloud!.domain).toBe('rpc.example.com');
		expect(parsed!.rssCloud!.port).toBe(80);
		expect(parsed!.rssCloud!.path).toBe('/RPC2');
		expect(parsed!.rssCloud!.protocol).toBe('xml-rpc');
	});

	it('returns false when no cloud element', () => {
		const parsed = parseFeedXml(RSS_SAMPLE);
		expect(parsed).not.toBeNull();
		expect(parsed!.hasRssCloud).toBe(false);
		expect(parsed!.rssCloud).toBeNull();
	});

	it('returns false for Atom feeds', () => {
		const parsed = parseFeedXml(ATOM_SAMPLE);
		expect(parsed).not.toBeNull();
		expect(parsed!.hasRssCloud).toBe(false);
	});
});