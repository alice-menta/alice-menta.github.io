import path from 'node:path';
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { PhotoData } from './content';

export const ALLOWED_MEDIA_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'] as const;

export const SOCIAL_COVER_WIDTH = 1200;
export const SOCIAL_COVER_HEIGHT = 630;
export const FAVICON_SIZE = 64;
export const FAVICON_BACKGROUND = '#F4F4F4';
export const FAVICON_PATH = '/favicon.png';
export const APPLE_TOUCH_ICON_PATH = '/apple-touch-icon.png';
export const MASKABLE_ICON_SIZES = [192, 512] as const;

export function getMaskableIconPath(size: (typeof MASKABLE_ICON_SIZES)[number]) {
  return `/icon-${size}.png`;
}

export type PhotoSlot = 'logo' | 'mark' | 'hero' | 'feature' | 'portrait' | 'card' | 'tile' | 'wide';
export type PhotoPriority = 'hero' | 'logo' | 'lazy';

export interface MediaContext {
  document: string;
  field: string;
}

export type MediaModuleLoader = () => Promise<{ default: ImageMetadata }>;
export type MediaModuleMap = Record<string, MediaModuleLoader>;

type Breakpoint = 'mobile' | 'tablet' | 'desktop';

interface SlotSize {
  span?: number;
  cap?: number;
  aspect?: number;
  position?: string;
}

interface SlotConfig {
  priority: PhotoPriority;
  crop?: boolean;
  widths?: readonly number[];
  sizes: Record<Breakpoint, SlotSize>;
}

const STANDARD_WIDTHS = [320, 480, 640, 768, 960, 1200];
const GRID = {
  mobile: { columns: 4, margin: 20, gap: 12, maxContainer: 727 },
  tablet: { columns: 8, margin: 40, gap: 20, maxContainer: 943 },
  desktop: { columns: 12, margin: 64, gap: 24, maxContainer: 1248 },
};

const fixed = (cap: number): SlotSize => ({ cap });

/**
 * Generic layout slots. `hero` fills the first screen beside the text, `feature` is the photo next to a text
 * section, `portrait` the taller person photo, `card` and `tile` the photo of a three- or four-up link card,
 * `wide` a full-width band.
 */
export const SLOT_CONFIGS: Record<PhotoSlot, SlotConfig> = {
  logo: {
    priority: 'logo', widths: [64, 76, 88, 128, 152, 176],
    sizes: { mobile: fixed(64), tablet: fixed(76), desktop: fixed(88) },
  },
  mark: {
    priority: 'lazy', widths: [160, 240, 320, 480],
    sizes: { mobile: fixed(200), tablet: fixed(240), desktop: fixed(240) },
  },
  hero: {
    priority: 'hero', crop: true,
    sizes: {
      mobile: { span: 4, aspect: 4 / 3, position: '50% 35%' },
      tablet: { span: 8, aspect: 3 / 2, position: '50% 35%' },
      desktop: { span: 6, aspect: 7 / 8, position: '50% 35%' },
    },
  },
  feature: {
    priority: 'lazy', crop: true,
    sizes: {
      mobile: { span: 4, aspect: 4 / 3, position: '50% 40%' },
      tablet: { span: 8, aspect: 3 / 2, position: '50% 40%' },
      desktop: { span: 5, aspect: 4 / 5, position: '50% 40%' },
    },
  },
  portrait: {
    priority: 'lazy', crop: true,
    sizes: {
      mobile: { span: 4, aspect: 5 / 4, position: '51% 42%' },
      tablet: { span: 8, aspect: 3 / 2, position: '51% 42%' },
      desktop: { span: 5, aspect: 4 / 5, position: '51% 42%' },
    },
  },
  card: {
    priority: 'lazy', crop: true, widths: [320, 480, 640, 768],
    sizes: {
      mobile: { span: 4, aspect: 4 / 3 }, tablet: { span: 4, aspect: 4 / 3 }, desktop: { span: 4, aspect: 4 / 3 },
    },
  },
  tile: {
    priority: 'lazy', crop: true, widths: [320, 480, 640, 768],
    sizes: {
      mobile: { span: 4, aspect: 4 / 3 }, tablet: { span: 4, aspect: 4 / 3 }, desktop: { span: 3, aspect: 4 / 3 },
    },
  },
  wide: {
    priority: 'lazy', crop: true,
    sizes: {
      mobile: { span: 4, aspect: 3 / 2 }, tablet: { span: 8, aspect: 16 / 9 }, desktop: { span: 12, aspect: 21 / 9 },
    },
  },
};

type Dimensions = Pick<ImageMetadata, 'width' | 'height'>;

function cropFactor(size: SlotSize, image: Dimensions) {
  return size.aspect ? Math.max(1, image.width / image.height / size.aspect) : 1;
}

function maximumWidth(size: SlotSize, breakpoint: Breakpoint) {
  const { columns, gap, maxContainer } = GRID[breakpoint];
  const gridWidth = size.span ? (maxContainer + gap) * size.span / columns - gap : Infinity;
  return Math.min(gridWidth, size.cap ?? Infinity);
}

export function computeSlotSizes(slot: PhotoSlot, image: Dimensions): string {
  const { sizes } = SLOT_CONFIGS[slot];
  const sizeFor = (breakpoint: Breakpoint, margin = GRID[breakpoint].margin) => {
    const size = sizes[breakpoint];
    const factor = cropFactor(size, image);
    const cap = Math.floor(Math.min(image.width, maximumWidth(size, breakpoint) * factor));
    if (!size.span) return `${cap}px`;

    const { gap, columns } = GRID[breakpoint];
    const span = size.span / columns;
    const percent = Number((100 * span * factor).toFixed(4));
    const offset = Number((((2 * margin - gap) * span + gap) * factor).toFixed(4));
    return `min(calc(${percent}vw - ${offset}px), ${cap}px)`;
  };

  return [
    `(min-width: 64rem) ${sizeFor('desktop')}`,
    `(min-width: 48rem) ${sizeFor('tablet')}`,
    `(min-width: 22.5rem) ${sizeFor('mobile')}`,
    sizeFor('mobile', 16),
  ].join(', ');
}

export class MediaResolutionError extends Error {
  readonly mediaPath: string;
  readonly document?: string;
  readonly field?: string;
  readonly requiredDimensions?: string;

  constructor(
    message: string,
    details: {
      mediaPath: string;
      document?: string;
      field?: string;
      requiredDimensions?: string;
    }
  ) {
    const parts: string[] = [];
    if (details.document) parts.push(`document=${details.document}`);
    if (details.field) parts.push(`field=${details.field}`);
    if (details.requiredDimensions) parts.push(`required=${details.requiredDimensions}`);
    parts.push(`path="${details.mediaPath}"`);
    super(`${message} (${parts.join(', ')})`);
    this.name = 'MediaResolutionError';
    this.mediaPath = details.mediaPath;
    this.document = details.document;
    this.field = details.field;
    this.requiredDimensions = details.requiredDimensions;
  }
}

const MEDIA_MODULES: MediaModuleMap = import.meta.glob<{ default: ImageMetadata }>([
  '/src/assets/media/**/*.[jJ][pP][gG]',
  '/src/assets/media/**/*.[jJ][pP][eE][gG]',
  '/src/assets/media/**/*.[pP][nN][gG]',
  '/src/assets/media/**/*.[wW][eE][bB][pP]',
]);

const metadataCache = new Map<string, Promise<ImageMetadata>>();

export function validateLogicalMediaPath(src: string, context: Partial<MediaContext> = {}): string {
  if (typeof src !== 'string' || src.length === 0) {
    throw new MediaResolutionError('Image path must be a non-empty string', {
      mediaPath: String(src),
      ...context,
    });
  }

  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(src) || src.startsWith('//')) {
    throw new MediaResolutionError('Remote URLs and protocol-relative paths are not allowed for CMS media', {
      mediaPath: src,
      ...context,
    });
  }

  if (!src.startsWith('/media/')) {
    throw new MediaResolutionError('CMS image path must start with exact prefix "/media/"', {
      mediaPath: src,
      ...context,
    });
  }

  if (
    src.includes('\\') ||
    src.includes('?') ||
    src.includes('#') ||
    src.includes('%') ||
    /[\r\n\t\0]/.test(src)
  ) {
    throw new MediaResolutionError('CMS image path contains forbidden characters (backslash, query, hash, escape, or control character)', {
      mediaPath: src,
      ...context,
    });
  }

  const relative = src.slice('/media/'.length);
  if (relative.length === 0) {
    throw new MediaResolutionError('CMS image path must include a file name after "/media/"', {
      mediaPath: src,
      ...context,
    });
  }

  const segments = relative.split('/');
  for (const segment of segments) {
    if (segment.length === 0 || segment === '.' || segment === '..') {
      throw new MediaResolutionError('CMS image path contains empty or relative path segments', {
        mediaPath: src,
        ...context,
      });
    }
  }

  const fileName = segments[segments.length - 1];
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex <= 0 || dotIndex === fileName.length - 1) {
    throw new MediaResolutionError('CMS image path must have a valid file extension', {
      mediaPath: src,
      ...context,
    });
  }

  const ext = fileName.slice(dotIndex + 1).toLowerCase();
  if (!(ALLOWED_MEDIA_EXTENSIONS as readonly string[]).includes(ext)) {
    throw new MediaResolutionError(
      `Unsupported image extension ".${ext}". Allowed: ${ALLOWED_MEDIA_EXTENSIONS.join(', ')}`,
      { mediaPath: src, ...context }
    );
  }

  return `/src/assets${src}`;
}

export async function resolveMediaAsset(
  src: string,
  context: Partial<MediaContext> = {},
  modules: MediaModuleMap = MEDIA_MODULES
): Promise<ImageMetadata> {
  const assetKey = validateLogicalMediaPath(src, context);

  const isDefaultMap = modules === MEDIA_MODULES;
  if (isDefaultMap && metadataCache.has(assetKey)) {
    return metadataCache.get(assetKey)!;
  }

  if (!Object.prototype.hasOwnProperty.call(modules, assetKey)) {
    throw new MediaResolutionError('Media asset not found in src/assets/media (exact case-sensitive match required)', {
      mediaPath: src,
      ...context,
    });
  }

  const loadPromise = (async () => {
    let mod: { default: ImageMetadata };
    try {
      mod = await modules[assetKey]();
    } catch (err) {
      throw new MediaResolutionError(
        `Failed to load media asset: ${err instanceof Error ? err.message : String(err)}`,
        { mediaPath: src, ...context }
      );
    }

    const meta = mod?.default;
    // Inspect the `src` property descriptor without invoking Astro's tracked `meta.src` getter,
    // which would otherwise mark the unoptimized source file as directly referenced in dist/_astro/.
    const srcDescriptor =
      meta && typeof meta === 'object' ? Object.getOwnPropertyDescriptor(meta, 'src') : undefined;
    const hasValidSrc =
      srcDescriptor !== undefined &&
      (typeof srcDescriptor.get === 'function' ||
        (typeof srcDescriptor.value === 'string' && srcDescriptor.value.length > 0));

    if (
      !meta ||
      typeof meta !== 'object' ||
      !hasValidSrc ||
      typeof meta.width !== 'number' ||
      typeof meta.height !== 'number' ||
      meta.width <= 0 ||
      meta.height <= 0
    ) {
      throw new MediaResolutionError('Media asset is corrupted or missing valid intrinsic dimensions', {
        mediaPath: src,
        ...context,
      });
    }

    return meta;
  })();

  if (isDefaultMap) {
    metadataCache.set(assetKey, loadPromise);
    loadPromise.catch(() => metadataCache.delete(assetKey));
  }

  return loadPromise;
}

export function listIndexedMediaPaths(modules: MediaModuleMap = MEDIA_MODULES): string[] {
  return Object.keys(modules)
    .filter((key) => key.startsWith('/src/assets/media/'))
    .map((key) => key.slice('/src/assets'.length))
    .sort();
}

export function computeCandidateWidths(image: Dimensions, slot: PhotoSlot): number[] {
  const { sizes, widths = STANDARD_WIDTHS } = SLOT_CONFIGS[slot];
  const maximum = Math.max(...(Object.keys(sizes) as Breakpoint[]).map((breakpoint) =>
    maximumWidth(sizes[breakpoint], breakpoint) * cropFactor(sizes[breakpoint], image)));
  const limit = Math.min(image.width, 1440, Math.floor(maximum * 2));
  if (widths.length && widths[0] > limit) return [limit];
  return [...new Set([...widths.filter((width) => width <= limit), limit])].sort((a, b) => a - b);
}

export const SOCIAL_COVER_PATH = '/social-cover.jpg';
// The logo never fills the card: it stays within this share of the cover height so the
// small source is upscaled only a little and keeps clear margins in every crop.
const SOCIAL_COVER_LOGO_SHARE = 0.7;

export interface GeneratedSocialCover {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export function getSocialCover(logo: PhotoData): GeneratedSocialCover {
  return { src: SOCIAL_COVER_PATH, width: SOCIAL_COVER_WIDTH, height: SOCIAL_COVER_HEIGHT, alt: logo.alt };
}

/** Opaque 1200x630 JPEG: the whole logo, centred on the logo background, never cropped. */
export async function generateSocialCoverBuffer(
  photo: PhotoData,
  context: MediaContext = { document: 'src/content/site.yml', field: 'logo' },
  rootDir: string = process.cwd()
): Promise<Buffer> {
  const absoluteFile = await resolveLogoFile(photo, context, rootDir);
  const { default: sharp } = await import('sharp');
  const logo = await sharp(absoluteFile)
    .rotate()
    .resize(
      Math.round(SOCIAL_COVER_WIDTH * SOCIAL_COVER_LOGO_SHARE),
      Math.round(SOCIAL_COVER_HEIGHT * SOCIAL_COVER_LOGO_SHARE),
      { fit: 'inside', background: FAVICON_BACKGROUND }
    )
    .flatten({ background: FAVICON_BACKGROUND })
    .toBuffer();
  return sharp({
    create: {
      width: SOCIAL_COVER_WIDTH,
      height: SOCIAL_COVER_HEIGHT,
      channels: 3,
      background: FAVICON_BACKGROUND,
    },
  })
    .composite([{ input: logo, gravity: 'centre' }])
    .jpeg({ quality: 90 })
    .toBuffer();
}

export async function generateOptimizedPortrait(
  photo: PhotoData,
  context: MediaContext = { document: 'src/content/profile.yml', field: 'story.image' }
): Promise<{ src: string; width: number; height: number }> {
  const metadata = await resolveMediaAsset(photo.src, context);
  const targetWidth = Math.min(metadata.width, 960);
  const image = await getImage({
    src: metadata,
    width: targetWidth,
    format: 'jpeg',
    quality: 82,
  });

  return {
    src: image.src,
    width: Number(image.attributes.width ?? targetWidth),
    height: Number(image.attributes.height ?? Math.round((metadata.height * targetWidth) / metadata.width)),
  };
}

async function resolveLogoFile(photo: PhotoData, context: MediaContext, rootDir: string): Promise<string> {
  const assetKey = validateLogicalMediaPath(photo.src, context);
  await resolveMediaAsset(photo.src, context);

  const mediaRoot = path.resolve(rootDir, 'src', 'assets', 'media');
  const relativeFromRoot = assetKey.slice(1); // drop leading slash
  const absoluteFile = path.resolve(rootDir, relativeFromRoot);

  if (!absoluteFile.startsWith(`${mediaRoot}${path.sep}`)) {
    throw new MediaResolutionError('Resolved logo source escapes media directory', {
      mediaPath: photo.src,
      ...context,
    });
  }
  return absoluteFile;
}

export async function generateFaviconBuffer(
  photo: PhotoData,
  { size = FAVICON_SIZE, artworkSize = size }: { size?: number; artworkSize?: number } = {},
  context: MediaContext = { document: 'src/content/site.yml', field: 'logo' },
  rootDir: string = process.cwd()
): Promise<Buffer> {
  const absoluteFile = await resolveLogoFile(photo, context, rootDir);

  const paddingStart = Math.floor((size - artworkSize) / 2);
  const paddingEnd = size - artworkSize - paddingStart;
  const { default: sharp } = await import('sharp');
  return sharp(absoluteFile)
    .rotate()
    .resize(artworkSize, artworkSize, {
      fit: 'contain',
      background: FAVICON_BACKGROUND,
    })
    .flatten({ background: FAVICON_BACKGROUND })
    .extend({
      top: paddingStart, bottom: paddingEnd, left: paddingStart, right: paddingEnd,
      background: FAVICON_BACKGROUND,
    })
    .png()
    .toBuffer();
}
