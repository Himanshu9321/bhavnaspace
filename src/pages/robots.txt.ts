import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://bhavnaspace.com');
  const sitemap = new URL('/sitemap.xml', base).toString();

  const body = `User-agent: *
Allow: /

# Keep admin and auth surfaces out of the index
Disallow: /admin/
Disallow: /api/

Sitemap: ${sitemap}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
};
