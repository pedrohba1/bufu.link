import type { Component } from 'svelte';
import { render } from 'svelte/server';

export type ArticleFrontmatter = {
	title: string;
	date: string;
	excerpt?: string;
	author?: string;
	slug?: string;
};

export type ArticleSummary = ArticleFrontmatter & {
	slug: string;
};

type MarkdownModule = {
	default: Component;
	metadata?: Partial<ArticleFrontmatter>;
};

type ArticleRecord = ArticleSummary & {
	module: MarkdownModule;
};

const markdownModules = import.meta.glob('@src/data/*.md', { eager: true });

const slugFromPath = (filepath: string) =>
	filepath
		.split('/')
		.pop()
		?.replace(/\.md$/, '') ?? '';

const coerceRecord = (filepath: string, mod: MarkdownModule): ArticleRecord => {
	const fallbackSlug = slugFromPath(filepath);
	const metadata = mod.metadata ?? {};
	const slug = metadata.slug ?? fallbackSlug;
	return {
		slug,
		title: metadata.title ?? slug,
		date: metadata.date ?? '1970-01-01',
		excerpt: metadata.excerpt,
		author: metadata.author,
		module: mod
	};
};

const articleRecords: ArticleRecord[] = Object.entries(markdownModules).map(([filepath, module]) =>
	coerceRecord(filepath, module as MarkdownModule)
);

const sortByNewest = (articles: ArticleSummary[]) =>
	articles.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export const getArticles = (limit?: number): ArticleSummary[] => {
	const sorted = sortByNewest(articleRecords);
	if (typeof limit === 'number' && !Number.isNaN(limit)) {
		return sorted.slice(0, limit);
	}
	return sorted;
};

export const getArticle = async (slug: string): Promise<(ArticleSummary & { html: string }) | null> => {
	const record = articleRecords.find((entry) => entry.slug === slug);
	if (!record) return null;
	const rendered = await render(record.module.default, {});
	return {
		slug: record.slug,
		title: record.title,
		date: record.date,
		excerpt: record.excerpt,
		author: record.author,
		html: rendered.html
	};
};
