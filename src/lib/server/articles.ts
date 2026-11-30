import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { normalizeLanguage } from '$lib/i18n';

export type ArticleFrontmatter = {
	title: string;
	date: string;
	excerpt?: string;
	author?: string;
	language?: string;
	slug?: string;
	tags?: string[];
	image?: string;
};

export type ArticleSummary = ArticleFrontmatter & {
	slug: string;
	language: string;
};

type MarkdownModule = {
	default: Component;
	metadata?: Partial<ArticleFrontmatter>;
};

type ArticleRecord = ArticleSummary & {
	module: MarkdownModule;
	markdownBody: string;
};

const markdownModules = import.meta.glob('@src/data/*.md', { eager: true });
const rawMarkdownModules = import.meta.glob('@src/data/*.md', {
	eager: true,
	query: '?raw',
	import: 'default'
}) as Record<string, string>;

const slugFromPath = (filepath: string) =>
	filepath
		.split('/')
		.pop()
		?.replace(/\.md$/, '') ?? '';

const stripFrontmatter = (raw: string): string => {
	const match = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
	return match ? raw.slice(match[0].length) : raw;
};

const coerceRecord = (filepath: string, mod: MarkdownModule): ArticleRecord => {
	const fallbackSlug = slugFromPath(filepath);
	const metadata = mod.metadata ?? {};
	const slug = metadata.slug ?? fallbackSlug;
	const language = normalizeLanguage(metadata.language) ?? 'en';
	const raw = rawMarkdownModules[filepath] ?? '';
	return {
		slug,
		title: metadata.title ?? slug,
		date: metadata.date ?? '1970-01-01',
		excerpt: metadata.excerpt,
		author: metadata.author,
		language,
		tags: metadata.tags ?? [],
		image: metadata.image,
		module: mod,
		markdownBody: stripFrontmatter(raw)
	};
};

const articleRecords: ArticleRecord[] = Object.entries(markdownModules).map(([filepath, module]) =>
	coerceRecord(filepath, module as MarkdownModule)
);

const sortByNewest = (articles: ArticleSummary[]) =>
	articles.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export const getArticles = (limit?: number, language?: string, tag?: string): ArticleSummary[] => {
	const normalizedLanguage = normalizeLanguage(language);
	let filtered = normalizedLanguage
		? articleRecords.filter((entry) => entry.language === normalizedLanguage)
		: articleRecords;
	if (tag) {
		filtered = filtered.filter((entry) => entry.tags?.includes(tag));
	}
	const sorted = sortByNewest(filtered);
	if (typeof limit === 'number' && !Number.isNaN(limit)) {
		return sorted.slice(0, limit);
	}
	return sorted;
};

export const getArticle = async (
	slug: string,
	language?: string
): Promise<(ArticleSummary & { html: string; markdownBody: string }) | null> => {
	const candidates = articleRecords.filter((entry) => entry.slug === slug);
	if (candidates.length === 0) return null;

	const normalized = normalizeLanguage(language);
	const record =
		candidates.find((entry) => entry.language === normalized) ??
		candidates.find((entry) => entry.language === 'en') ??
		candidates[0];

	const rendered = await render(record.module.default, {});
	return {
		slug: record.slug,
		title: record.title,
		date: record.date,
		excerpt: record.excerpt,
		author: record.author,
		language: record.language,
		tags: record.tags,
		image: record.image,
		html: rendered.html,
		markdownBody: record.markdownBody
	};
};
