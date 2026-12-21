import { readdir, readFile, lstat } from 'node:fs/promises';
import { basename, extname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brotliDecompressSync, gunzipSync, zstdDecompressSync } from 'node:zlib';
import { PAGE_KEYS, LEGACY_ALIASES, getPagePath } from '../src/lib/routes.ts';
import { contactRules, findContactLeak } from '../src/lib/contact-leaks.mjs';

const requiredFiles = [
  // The projects index is only built while the collection has entries.
  ...PAGE_KEYS.filter((key) => key !== 'projects').map((key) => (getPagePath(key) === '/' ? '' : getPagePath(key).slice(1)) + 'index.html'),
  ...LEGACY_ALIASES.map(({ slug }) => slug + '/index.html'),
  'robots.txt', 'sitemap-index.xml', 'favicon.png',
];
const sourceName = /(?:\.(?:map|astro|tsx?|jsx|svelte|vue|ya?ml)(?:\.(?:br|gz|zst))?$|^\.(?:git|env)(?:\.|$)|^package(?:-lock)?\.json$)/i;
const decoders = { '.gz': gunzipSync, '.br': brotliDecompressSync, '.zst': zstdDecompressSync };
const copiedSource = /(?:^|\/)(?:_source|src|content)(?:\/|$)|(?:^|\/)(?:site|guide|home|profile|consulting|people|training|guida|onsite|contact|center|clinic|academy|projects)\.json$/i;
const archives = /\.(?:zip|tar|7z|rar|bz2|xz|zlib|deflate|tgz)$/i;

class ScanError extends Error {}

function reject(path, rule) {
  throw new ScanError(`${JSON.stringify(path)}: ${rule}`);
}

function detectTextLeak(text, rules, plausiblePhone) {
  return findContactLeak(text, rules, { plausiblePhone });
}

function scanBytes(bytes, name, rules, report, depth = 0) {
  const text = bytes.toString('utf8');
  const looksTextual = !/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(text);
  const detected = detectTextLeak(text, rules, looksTextual);
  if (detected) reject(report, detected);

  if (looksTextual && /<[a-z!]/i.test(text)) {
    const visible = text
      .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<\/?(?:wbr|span|b|em|strong|i)\b[^>]*>/gi, '')
      .replace(/<[^>]*>/g, ' ');
    const leak = detectTextLeak(visible, rules, true);
    if (leak) reject(report, leak);
  }
  if (looksTextual && /(?:\/\/[#@]|\/\*[#@])\s*sourceMappingURL\s*=/.test(text)) reject(report, 'source map reference');

  if (!looksTextual) {
    for (const candidate of [
      bytes.toString('latin1'),
      bytes.toString('utf16le'),
      bytes.subarray(1).toString('utf16le'),
    ]) {
      const leak = detectTextLeak(candidate, rules, false);
      if (leak) reject(report, leak);
    }
    const chunks = text.match(/[\x20-\x7e]{16,}/g) ?? [];
    for (const chunk of chunks) {
      const leak = detectTextLeak(chunk, rules, true);
      if (leak) reject(report, leak);
    }
  }

  const extension = extname(name).toLowerCase();
  const gzip = bytes[0] === 0x1f && bytes[1] === 0x8b;
  const zstd = bytes[0] === 0x28 && bytes[1] === 0xb5 && bytes[2] === 0x2f && bytes[3] === 0xfd;
  const inflate = gzip ? gunzipSync : zstd ? zstdDecompressSync : decoders[extension];
  if (inflate) {
    if (depth >= 4) reject(report, 'too many nested compressed layers');
    let decoded;
    try {
      decoded = inflate(bytes, { maxOutputLength: 64 * 1024 * 1024 });
    } catch {
      reject(report, 'unreadable compressed artifact');
    }
    const innerName = decoders[extension] ? name.slice(0, -extension.length) : name;
    if (sourceName.test(basename(innerName)) || copiedSource.test(innerName)) reject(report, 'source or CMS artifact');
    scanBytes(decoded, innerName, rules, report, depth + 1);
  } else if (archives.test(name) || bytes.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) {
    reject(report, 'unsupported archive');
  }
}

export async function scanDist(root, channels) {
  const rules = contactRules(channels);
  const dist = resolve(root);
  const structure = await lstat(dist).catch(() => undefined);
  if (!structure?.isDirectory() || structure.isSymbolicLink()) reject('dist', 'missing output directory');

  const files = new Set();
  async function visit(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      const name = relative(dist, path).replaceAll('\\', '/');
      const pathLeak = detectTextLeak(name, rules, true);
      if (pathLeak) reject('[redacted artifact path]', pathLeak + ' in artifact name');
      if (sourceName.test(basename(name)) || copiedSource.test(name)) reject(name, 'source or CMS artifact');
      if (entry.isDirectory()) {
        await visit(path);
      } else if (entry.isFile()) {
        const bytes = await readFile(path);
        if (bytes.length > 0) files.add(name);
        scanBytes(bytes, name, rules, name);
      } else {
        reject(name, 'unsupported filesystem entry');
      }
    }
  }
  await visit(dist);
  for (const name of requiredFiles) {
    if (!files.has(name)) reject(name, 'missing or empty build artifact');
  }
  if (![...files].some((name) => /^sitemap-\d+\.xml$/.test(name))) reject('dist', 'missing sitemap URL list');
  return files.size;
}

async function main() {
  let channels;
  try {
    const { parseDocument } = await import('yaml');
    const raw = await readFile(new URL('../src/content/contact.yml', import.meta.url), 'utf8');
    const doc = parseDocument(raw, { prettyErrors: false });
    if (doc.errors.length || doc.warnings.length) throw new Error();
    ({ channels } = doc.toJS({ maxAliasCount: 0 }));
    if (typeof channels?.email !== 'string' || typeof channels?.phone !== 'string' ||
        !channels.email.trim() || !channels.phone.trim()) throw new Error();
  } catch {
    reject('src/content/contact.yml', 'could not read contact fields for verification');
  }
  const count = await scanDist('dist', channels);
  console.log(`Contact scan passed for ${count} files in dist/.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`Contact scan failed: ${error instanceof ScanError ? error.message : 'could not read output'}`);
    process.exitCode = 1;
  });
}
