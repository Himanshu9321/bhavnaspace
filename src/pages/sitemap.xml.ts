import type { APIRoute } from 'astro';
import { projects } from '../data/projects';

type SitemapEntry = {
  path: string;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  priority: string;
};

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://bhavnaspace.com');
  const lastmod = new Date().toISOString().slice(0, 10);

  const staticPages: SitemapEntry[] = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/projects/', changefreq: 'weekly', priority: '0.9' },
    { path: '/services/', changefreq: 'monthly', priority: '0.85' },
    { path: '/furniture/', changefreq: 'monthly', priority: '0.8' },
    { path: '/about/', changefreq: 'monthly', priority: '0.75' },
    { path: '/contact/', changefreq: 'monthly', priority: '0.9' },
  ];

  const projectPages: SitemapEntry[] = projects.map((p) => ({
    path: `/projects/${p.slug}/`,
    changefreq: 'monthly',
    priority: '0.85',
  }));

  const urls = [...staticPages, ...projectPages];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${new URL(entry.path, base).toString()}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
