import type { APIRoute } from 'astro';
import { getSiteContent } from '../lib/content';
import { generateFaviconBuffer } from '../lib/media';

export const GET: APIRoute = async () => {
  const site = getSiteContent();
  const pngBuffer = await generateFaviconBuffer(site.logo, {
    document: 'src/content/site.yml',
    field: 'logo',
  });

  return new Response(new Uint8Array(pngBuffer), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
