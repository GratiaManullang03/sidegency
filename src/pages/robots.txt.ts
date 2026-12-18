import type { APIRoute } from 'astro';

// TODO(T3.2): point to the sitemap built from `site`
export const GET: APIRoute = () =>
  new Response('User-agent: *\nAllow: /\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
