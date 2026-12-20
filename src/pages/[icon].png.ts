import type { APIRoute, GetStaticPaths } from 'astro';
import { getSiteContent } from '../lib/content';
import {
  APPLE_TOUCH_ICON_PATH, FAVICON_PATH, FAVICON_SIZE, MASKABLE_ICON_SIZES,
  generateFaviconBuffer, getMaskableIconPath,
} from '../lib/media';

export const getStaticPaths = (() => [
  { path: FAVICON_PATH, size: FAVICON_SIZE, artworkSize: FAVICON_SIZE },
  { path: APPLE_TOUCH_ICON_PATH, size: 180, artworkSize: 144 },
  ...MASKABLE_ICON_SIZES.map((size) => ({
    path: getMaskableIconPath(size),
    size,
    // The artwork square fits inside the maskable safe circle (80% diameter).
    artworkSize: Math.floor(size * 0.56),
  })),
].map(({ path, size, artworkSize }) => ({
  params: { icon: path.slice(1, -'.png'.length) },
  props: { size, artworkSize },
}))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const pngBuffer = await generateFaviconBuffer(getSiteContent().logo, props);
  return new Response(new Uint8Array(pngBuffer), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
