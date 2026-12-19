import type { APIRoute } from 'astro';
import { buildRobotsTxt } from '../lib/metadata';
import { SITE_ORIGIN } from '../lib/routes';

export const GET: APIRoute = ({ site }) => {
  const origin = site ? site.toString().replace(/\/$/, '') : SITE_ORIGIN;
  return new Response(buildRobotsTxt(origin), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
