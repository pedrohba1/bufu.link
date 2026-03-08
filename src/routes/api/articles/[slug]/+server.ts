import type { RequestHandler } from '@sveltejs/kit';
import { json, error } from '@sveltejs/kit';
import { getArticle } from '$lib/server/articles';

export const GET: RequestHandler = async ({ params }) => {
  const slug = params.slug;
  if (!slug) throw error(400, 'Missing slug');
  const article = await getArticle(slug);
  if (!article) throw error(404, 'Article not found');
  return json({
    slug: article.slug,
    title: article.title,
    date: article.date,
    excerpt: article.excerpt,
    author: article.author,
    content: article.html
  });
};
