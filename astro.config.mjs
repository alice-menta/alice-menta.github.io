import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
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
  site: 'https://www.alicementabeautyconsultant.com',
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => new URL(page).pathname !== '/home-page/',
    }),
    pruneUnusedMediaIntegration,
  ],
});
