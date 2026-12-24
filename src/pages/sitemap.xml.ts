import type { APIRoute } from 'astro';
import { articlePath, locale, pageUrl, routes } from '@src/i18n/config';
import { getPosts } from '@src/sanity/content';

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const paths = [...Object.values(routes[locale]), ...posts.map(({ slug }) => articlePath(slug))];
  const urls = paths.map((path) => `<url><loc>${pageUrl(path)}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
