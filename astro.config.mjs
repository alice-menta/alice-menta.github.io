import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { PAGE_KEYS, SITE_ORIGIN, getPagePath } from './src/lib/routes.ts';

const canonicalPaths = new Set(PAGE_KEYS.map(getPagePath));
import { pruneUnusedDistMedia } from './src/lib/dist-media.ts';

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
  site: SITE_ORIGIN,
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => canonicalPaths.has(new URL(page).pathname),
    }),
    pruneUnusedMediaIntegration,
  ],
});
