import fs from 'node:fs';
import path from 'node:path';

const IMAGE_ASSET_EXT_RE = /\.(jpe?g|png|webp|avif)$/i;
const REFERENCE_SCAN_EXT_RE = /\.(html|css|js|mjs|xml|json|txt|webmanifest)$/i;
const ASTRO_ASSET_REF_RE = /\/_astro\/([A-Za-z0-9._-]+\.(?:jpe?g|png|webp|avif))/gi;

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

/**
 * Collects all `/_astro/<image>` file names referenced anywhere in built output files.
 */
export function collectReferencedAstroImages(distDir: string): Set<string> {
  const referenced = new Set<string>();
  const files = walkFiles(distDir);

  for (const file of files) {
    if (!REFERENCE_SCAN_EXT_RE.test(file)) continue;
    const content = fs.readFileSync(file, 'utf8');
    let match: RegExpExecArray | null;
    ASTRO_ASSET_REF_RE.lastIndex = 0;
    while ((match = ASTRO_ASSET_REF_RE.exec(content)) !== null) {
      referenced.add(match[1]);
    }
  }

  return referenced;
}

/**
 * Reports image files present in `dist/_astro/` that are not referenced by any built page or asset.
 */
export function findUnusedDistMedia(distDir: string): {
  unused: string[];
  referenced: string[];
} {
  const astroDir = path.join(distDir, '_astro');
  if (!fs.existsSync(astroDir)) {
    return { unused: [], referenced: [] };
  }

  const referencedSet = collectReferencedAstroImages(distDir);
  const unused: string[] = [];
  const referenced: string[] = [];

  for (const entry of fs.readdirSync(astroDir, { withFileTypes: true })) {
    if (!entry.isFile() || !IMAGE_ASSET_EXT_RE.test(entry.name)) continue;
    if (referencedSet.has(entry.name)) {
      referenced.push(entry.name);
    } else {
      unused.push(entry.name);
    }
  }

  return {
    unused: unused.sort(),
    referenced: referenced.sort(),
  };
}

/**
 * Deletes unreferenced image originals and unused uploads from `dist/_astro/` after static build.
 */
export function pruneUnusedDistMedia(distDir: string): {
  removed: string[];
  kept: string[];
} {
  const { unused, referenced } = findUnusedDistMedia(distDir);
  const astroDir = path.join(distDir, '_astro');

  for (const fileName of unused) {
    fs.rmSync(path.join(astroDir, fileName), { force: true });
  }

  return {
    removed: unused,
    kept: referenced,
  };
}
