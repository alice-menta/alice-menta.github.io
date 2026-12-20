import type { APIRoute } from 'astro';
import { getSiteContent } from '../lib/content';
import { MASKABLE_ICON_SIZES, getMaskableIconPath } from '../lib/media';
import { THEME_COLOR } from '../lib/metadata';

export const GET: APIRoute = () => {
  const { brand, name } = getSiteContent();
  return Response.json({
    name: brand,
    short_name: name,
    start_url: '/',
    display: 'browser',
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    icons: MASKABLE_ICON_SIZES.map((size) => ({
      src: getMaskableIconPath(size),
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose: 'any maskable',
    })),
  }, { headers: { 'Content-Type': 'application/manifest+json' } });
};
