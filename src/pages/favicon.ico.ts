import type { APIRoute } from 'astro';
import { getSiteContent } from '../lib/content';
import { generateFaviconBuffer } from '../lib/media';

export const GET: APIRoute = async () => {
  const size = 32;
  const png = await generateFaviconBuffer(getSiteContent().logo, { size });

  // ICO directory and one image entry, followed by the PNG payload.
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // Icon file type
  header.writeUInt16LE(1, 4); // Image count
  header[6] = size;
  header[7] = size;
  header.writeUInt16LE(1, 10); // Color planes
  header.writeUInt16LE(24, 12); // Bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(header.length, 18);

  return new Response(new Uint8Array(Buffer.concat([header, png])), {
    headers: {
      'Content-Type': 'image/x-icon',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
