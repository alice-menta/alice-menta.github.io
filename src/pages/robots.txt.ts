import type { APIRoute } from 'astro';
import { buildRobotsTxt } from '../lib/metadata';

export const GET: APIRoute = () => {
  return new Response(buildRobotsTxt(import.meta.env.SITE), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
