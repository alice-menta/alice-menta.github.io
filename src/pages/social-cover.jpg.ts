import type { APIRoute } from 'astro';
import { getSiteContent } from '../lib/content';
import { generateSocialCoverBuffer } from '../lib/media';

export const GET: APIRoute = async () => {
  const jpeg = await generateSocialCoverBuffer(getSiteContent().logo);
  return new Response(new Uint8Array(jpeg), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
