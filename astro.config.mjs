import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { PAGE_KEYS, PAGE_SLUGS, getPagePath } from './src/lib/routes.ts';
import { pruneUnusedDistMedia } from './src/lib/dist-media.ts';

export function getSiteUrl(value = process.env.SITE_URL ?? 'https://www.alicementabeautyconsultant.com') {
  const isOrigin = value === value.trim() && /^https:\/\/[^/?#\\@\s]+\/?$/i.test(value);
  const url = isOrigin ? URL.parse(value) : null;
  if (!url) {
    throw new Error('SITE_URL must be an absolute HTTPS origin with only an optional trailing slash.');
  }
  return url.origin;
}

const canonicalPaths = new Set(PAGE_KEYS.map(getPagePath));
const isCanonicalPath = (pathname) => canonicalPaths.has(pathname) || pathname.startsWith('/' + PAGE_SLUGS.projects + '/');

const pruneUnusedMediaIntegration = {
  name: 'prune-unused-dist-media',
  hooks: {
    'astro:build:done': ({ dir, logger }) => {
      const distDir = fileURLToPath(dir);
      const { removed } = pruneUnusedDistMedia(distDir);
      if (removed.length > 0) {
        logger.info(`Pruned ${removed.length} unreferenced image asset(s) from dist/_astro/`);
      }
    },
  },
};

export default defineConfig({
  site: getSiteUrl(),
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => isCanonicalPath(new URL(page).pathname),
    }),
    pruneUnusedMediaIntegration,
  ],
});
