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

export type PhotoSlot =
  | 'logo'
  | 'portrait'
  | 'reception'
  | 'lecture'
  | 'speaker'
  | 'arch'
  | 'consultation'
  | 'workshop'
  | 'entrance'
  | 'office'
  | 'conversation';

export type PhotoPriority = 'hero' | 'logo' | 'lazy';

export interface MediaContext {
  document?: string;
  field?: string;
}

export type MediaModuleLoader = () => Promise<{ default: ImageMetadata }>;
export type MediaModuleMap = Record<string, MediaModuleLoader>;

export interface SlotBreakpointSizing {
  /** Base fluid CSS expression (without outer `calc()`), or fixed pixel width */
  fluidExpr?: string;
  /** Maximum rendered CSS width at this breakpoint (grid ceiling or slot cap) */
  maxPx?: number;
  /** Fixed pixel width when slot is always narrower than its column */
  fixedPx?: number;
}

export interface SlotConfig {
  fit: 'cover' | 'contain';
  candidateWidths: readonly number[];
  maxRenderedWidth: number;
  /** Factor to compensate when CSS cover crops a landscape photo into a narrower portrait box */
  cropWidthFactor?: number;
  /** Default intrinsic aspect ratio used for static `sizes` fallback when metadata is omitted */
  defaultIntrinsicRatio?: number;
  sizing: {
    desktop: SlotBreakpointSizing;
    tablet: SlotBreakpointSizing;
    mobile: SlotBreakpointSizing;
  };
  sizes: string;
  defaultPriority: PhotoPriority;
  aspect?: {
    desktop?: string;
    tablet?: string;
    mobile?: string;
  };
  position?: {
    desktop?: string;
    tablet?: string;
    mobile?: string;
  };
  maxWidth?: {
    desktop?: string;
    tablet?: string;
    mobile?: string;
  };
}

const STANDARD_WIDTHS = [320, 480, 640, 768, 960, 1200] as const;
const INSET_WIDTHS = [104, 128, 160, 168, 180, 208, 224] as const;
const LOGO_WIDTHS = [64, 76, 88, 128, 152, 176] as const;

// Grid-derived fluid span expressions matching src/styles/tokens.css and src/styles/layout.css:
// Desktop (>=1024px): container = min(100vw - 128px, 1248px), 12 cols, 24px gutter
const DESKTOP_6_COLS = '50vw - 76px'; // 436px @ 1024px -> 612px @ 1376px+
const DESKTOP_5_COLS = '(100vw - 104px) * 5 / 12 - 24px'; // 359px @ 1024px -> 506px @ 1376px+
// Tablet (768px-1023px): container = 100vw - 80px, 8 cols, 20px gutter
const TABLET_8_COLS = '100vw - 80px'; // 688px @ 768px -> 943px @ 1023px
const TABLET_4_COLS = '50vw - 50px'; // 334px @ 768px -> 461.5px @ 1023px
const TABLET_3_COLS = '(100vw - 60px) * 3 / 8 - 20px'; // 245.5px @ 768px -> 341px @ 1023px
// Mobile (<768px): container = 100vw - 40px
const MOBILE_FULL = '100vw - 40px'; // 335px @ 375px -> 727px @ 767px

function parseAspectRatio(ratio?: string): number | undefined {
  if (!ratio) return undefined;
  const parts = ratio.split('/').map((part) => Number(part.trim()));
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1]) && parts[1] > 0) {
    return parts[0] / parts[1];
  }
  const single = Number(ratio.trim());
  return Number.isFinite(single) && single > 0 ? single : undefined;
}

function formatBreakpointSize(
  bp: SlotBreakpointSizing,
  cropFactor: number,
  intrinsicWidth?: number
): string {
  if (bp.fixedPx !== undefined) {
    const effective = intrinsicWidth !== undefined ? Math.min(bp.fixedPx, intrinsicWidth) : bp.fixedPx;
    return `${Math.round(effective)}px`;
  }

  const expr = bp.fluidExpr ?? MOBILE_FULL;
  const scaledExpr = cropFactor > 1.01 ? `(${expr}) * ${cropFactor}` : expr;

  const caps: number[] = [];
  if (bp.maxPx !== undefined) {
    caps.push(Math.round(bp.maxPx * cropFactor));
  }
  if (intrinsicWidth !== undefined) {
    caps.push(Math.round(intrinsicWidth));
  }

  if (caps.length > 0) {
    const cap = Math.min(...caps);
    return `min(calc(${scaledExpr}), ${cap}px)`;
  }

  return `calc(${scaledExpr})`;
}

export const SLOT_CONFIGS: Record<PhotoSlot, SlotConfig> = {
  logo: {
    fit: 'contain',
    candidateWidths: LOGO_WIDTHS,
    maxRenderedWidth: 88,
    sizing: {
      desktop: { fixedPx: 88 },
      tablet: { fixedPx: 76 },
      mobile: { fixedPx: 64 },
    },
    sizes: '(min-width: 1024px) 88px, (min-width: 768px) 76px, 64px',
    defaultPriority: 'logo',
    maxWidth: {
      desktop: '5.5rem',
      tablet: '4.75rem',
      mobile: '4rem',
    },
  },
  portrait: {
    fit: 'cover',
    candidateWidths: STANDARD_WIDTHS,
    maxRenderedWidth: 943,
    // 1280x853 (3:2) cropped to 7:8 on desktop loses horizontal pixels; account for ~1.72x crop scale
    cropWidthFactor: 1.72,
    defaultIntrinsicRatio: 1280 / 853,
    sizing: {
      desktop: { fluidExpr: DESKTOP_6_COLS, maxPx: 612 },
      tablet: { fluidExpr: TABLET_8_COLS },
      mobile: { fluidExpr: MOBILE_FULL },
    },
    sizes:
      '(min-width: 1024px) min(calc((50vw - 76px) * 1.72), 1053px), (min-width: 768px) calc(100vw - 80px), calc((100vw - 40px) * 1.2)',
    defaultPriority: 'hero',
    aspect: {
      desktop: '7 / 8',
      tablet: '3 / 2',
      mobile: '5 / 4',
    },
    position: {
      desktop: '51% 42%',
      tablet: '51% 42%',
      mobile: '51% 42%',
    },
  },
  reception: {
    fit: 'cover',
    candidateWidths: STANDARD_WIDTHS,
    maxRenderedWidth: 727,
    defaultIntrinsicRatio: 1,
    sizing: {
      desktop: { fluidExpr: DESKTOP_5_COLS, maxPx: 506 },
      tablet: { fluidExpr: TABLET_3_COLS },
      mobile: { fluidExpr: MOBILE_FULL },
    },
    sizes:
      '(min-width: 1024px) min(calc(((100vw - 104px) * 5 / 12 - 24px) * 1.25), 633px), (min-width: 768px) calc(((100vw - 60px) * 3 / 8 - 20px) * 1.25), calc(100vw - 40px)',
    defaultPriority: 'lazy',
    aspect: {
      desktop: '4 / 5',
      tablet: '4 / 5',
      mobile: '3 / 2',
    },
    position: {
      desktop: '60% 100%',
      tablet: '60% 100%',
      mobile: '60% 100%',
    },
  },
  lecture: {
    fit: 'contain',
    candidateWidths: STANDARD_WIDTHS,
    maxRenderedWidth: 727,
    sizing: {
      desktop: { fluidExpr: DESKTOP_6_COLS, maxPx: 612 },
      tablet: { fluidExpr: TABLET_8_COLS, maxPx: 600 },
      mobile: { fluidExpr: MOBILE_FULL },
    },
    sizes:
      '(min-width: 1024px) min(calc(50vw - 76px), 612px), (min-width: 768px) min(calc(100vw - 80px), 600px), calc(100vw - 40px)',
    defaultPriority: 'hero',
    aspect: {
      desktop: '1 / 1',
      tablet: '1 / 1',
      mobile: '1 / 1',
    },
    maxWidth: {
      desktop: '38.25rem',
      tablet: '37.5rem',
      mobile: '100%',
    },
  },
  speaker: {
    fit: 'contain',
    candidateWidths: INSET_WIDTHS,
    maxRenderedWidth: 160,
    sizing: {
      desktop: { fixedPx: 160 },
      tablet: { fixedPx: 128 },
      mobile: { fixedPx: 104 },
    },
    sizes: '(min-width: 1024px) 160px, (min-width: 768px) 128px, 104px',
    defaultPriority: 'lazy',
    maxWidth: {
      desktop: '10rem',
      tablet: '8rem',
      mobile: '6.5rem',
    },
  },
  arch: {
    fit: 'cover',
    candidateWidths: STANDARD_WIDTHS,
    maxRenderedWidth: 943,
    defaultIntrinsicRatio: 1,
    sizing: {
      desktop: { fluidExpr: DESKTOP_5_COLS, maxPx: 506 },
      tablet: { fluidExpr: TABLET_8_COLS },
      mobile: { fluidExpr: MOBILE_FULL },
    },
    sizes:
      '(min-width: 1024px) min(calc(((100vw - 104px) * 5 / 12 - 24px) * 1.25), 633px), (min-width: 768px) calc(100vw - 80px), calc(100vw - 40px)',
    defaultPriority: 'hero',
    aspect: {
      desktop: '4 / 5',
      tablet: '2 / 1',
      mobile: '4 / 3',
    },
    position: {
      desktop: '72% 45%',
      tablet: '60% 0%',
      mobile: '64% 0%',
    },
  },
  consultation: {
    fit: 'contain',
    candidateWidths: STANDARD_WIDTHS,
    maxRenderedWidth: 400,
    sizing: {
      desktop: { fluidExpr: DESKTOP_5_COLS, maxPx: 400 },
      tablet: { fluidExpr: TABLET_4_COLS, maxPx: 400 },
      mobile: { fluidExpr: MOBILE_FULL, maxPx: 400 },
    },
    sizes:
      '(min-width: 1024px) min(calc((100vw - 104px) * 5 / 12 - 24px), 400px), (min-width: 768px) min(calc(50vw - 50px), 400px), min(calc(100vw - 40px), 400px)',
    defaultPriority: 'lazy',
    maxWidth: {
      desktop: '25rem',
      tablet: '25rem',
      mobile: '25rem',
    },
  },
  workshop: {
    fit: 'contain',
    candidateWidths: INSET_WIDTHS,
    maxRenderedWidth: 224,
    sizing: {
      desktop: { fixedPx: 224 },
      tablet: { fixedPx: 180 },
      mobile: { fixedPx: 168 },
    },
    sizes: '(min-width: 1024px) 224px, (min-width: 768px) 180px, 168px',
    defaultPriority: 'lazy',
    maxWidth: {
      desktop: '14rem',
      tablet: '11.25rem',
      mobile: '10.5rem',
    },
  },
  entrance: {
    fit: 'cover',
    candidateWidths: STANDARD_WIDTHS,
    maxRenderedWidth: 727,
    defaultIntrinsicRatio: 1962 / 2048,
    sizing: {
      desktop: { fluidExpr: DESKTOP_6_COLS, maxPx: 612 },
      tablet: { fluidExpr: TABLET_4_COLS },
      mobile: { fluidExpr: MOBILE_FULL },
    },
    sizes:
      '(min-width: 1024px) min(calc(50vw - 76px), 612px), (min-width: 768px) calc((50vw - 50px) * 1.2), calc(100vw - 40px)',
    defaultPriority: 'lazy',
    aspect: {
      desktop: '5 / 4',
      tablet: '4 / 5',
      mobile: '3 / 2',
    },
    position: {
      desktop: '50% 70%',
      tablet: '50% 70%',
      mobile: '50% 65%',
    },
  },
  office: {
    fit: 'contain',
    candidateWidths: STANDARD_WIDTHS,
    maxRenderedWidth: 416,
    sizing: {
      desktop: { fluidExpr: DESKTOP_5_COLS, maxPx: 416 },
      tablet: { fluidExpr: TABLET_4_COLS, maxPx: 416 },
      mobile: { fluidExpr: MOBILE_FULL, maxPx: 416 },
    },
    sizes:
      '(min-width: 1024px) min(calc((100vw - 104px) * 5 / 12 - 24px), 416px), (min-width: 768px) min(calc(50vw - 50px), 416px), min(calc(100vw - 40px), 416px)',
    defaultPriority: 'lazy',
    aspect: {
      desktop: '1 / 1',
      tablet: '1 / 1',
      mobile: '1 / 1',
    },
    maxWidth: {
      desktop: '26rem',
      tablet: '26rem',
      mobile: '26rem',
    },
  },
  conversation: {
    fit: 'contain',
    candidateWidths: STANDARD_WIDTHS,
    maxRenderedWidth: 612,
    sizing: {
      desktop: { fluidExpr: DESKTOP_6_COLS, maxPx: 612 },
      tablet: { fluidExpr: TABLET_8_COLS, maxPx: 612 },
      mobile: { fluidExpr: MOBILE_FULL, maxPx: 612 },
    },
    sizes:
      '(min-width: 1024px) min(calc(50vw - 76px), 612px), (min-width: 768px) min(calc(100vw - 80px), 612px), min(calc(100vw - 40px), 612px)',
    defaultPriority: 'hero',
    maxWidth: {
      desktop: '38.25rem',
      tablet: '38.25rem',
      mobile: '38.25rem',
    },
  },
};

/**
 * Computes responsive `sizes` from actual grid spans, margins, slot caps,
 * cover-crop compensation, and the image's intrinsic width limit.
 */
export function computeSlotSizes(
  slot: PhotoSlot,
  intrinsic?: Pick<ImageMetadata, 'width' | 'height'>
): string {
  const config = SLOT_CONFIGS[slot];
  const imgRatio =
    intrinsic && intrinsic.height > 0
      ? intrinsic.width / intrinsic.height
      : config.defaultIntrinsicRatio;

  const cropFactorFor = (aspectStr?: string): number => {
    if (config.fit !== 'cover' || !imgRatio) return 1;
    const boxRatio = parseAspectRatio(aspectStr);
    if (!boxRatio || imgRatio <= boxRatio) return 1;
    return Math.ceil((imgRatio / boxRatio) * 100) / 100;
  };

  const intrinsicWidth = intrinsic?.width;
  const desktopSize = formatBreakpointSize(
    config.sizing.desktop,
    cropFactorFor(config.aspect?.desktop),
    intrinsicWidth
  );
  const tabletSize = formatBreakpointSize(
    config.sizing.tablet,
    cropFactorFor(config.aspect?.tablet),
    intrinsicWidth
  );
  const mobileSize = formatBreakpointSize(
    config.sizing.mobile,
    cropFactorFor(config.aspect?.mobile),
    intrinsicWidth
  );

  return `(min-width: 1024px) ${desktopSize}, (min-width: 768px) ${tabletSize}, ${mobileSize}`;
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

export function validateLogicalMediaPath(src: string, context: MediaContext = {}): string {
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
  context: MediaContext = {},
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

export function computeCandidateWidths(intrinsicWidth: number, slot: PhotoSlot): number[] {
  const config = SLOT_CONFIGS[slot];
  const factor = config.cropWidthFactor ?? 1;
  const maxAllowed = Math.min(1440, Math.round(config.maxRenderedWidth * 2 * factor));
  const upperBound = Math.min(intrinsicWidth, maxAllowed);

  const widths = new Set<number>();
  for (const w of config.candidateWidths) {
    if (w <= upperBound) {
      widths.add(w);
    }
  }

  if (intrinsicWidth <= maxAllowed && intrinsicWidth <= 1440) {
    widths.add(intrinsicWidth);
  }

  if (widths.size === 0) {
    widths.add(Math.max(1, Math.min(intrinsicWidth, 1440)));
  }

  return Array.from(widths).sort((a, b) => a - b);
}

export function assertSocialCoverDimensions(
  meta: Pick<ImageMetadata, 'width' | 'height'>,
  src: string,
  context: MediaContext = { document: 'src/content/home.yml', field: 'hero.image' }
): void {
  if (meta.width < SOCIAL_COVER_WIDTH || meta.height < SOCIAL_COVER_HEIGHT) {
    throw new MediaResolutionError(
      `Social cover image is too small (${meta.width}x${meta.height})`,
      {
        mediaPath: src,
        requiredDimensions: `${SOCIAL_COVER_WIDTH}x${SOCIAL_COVER_HEIGHT}`,
        ...context,
      }
    );
  }
}

export interface GeneratedSocialCover {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export async function generateSocialCover(
  photo: PhotoData,
  context: MediaContext = { document: 'src/content/home.yml', field: 'hero.image' }
): Promise<GeneratedSocialCover> {
  const metadata = await resolveMediaAsset(photo.src, context);
  assertSocialCoverDimensions(metadata, photo.src, context);

  const image = await getImage({
    src: metadata,
    width: SOCIAL_COVER_WIDTH,
    height: SOCIAL_COVER_HEIGHT,
    format: 'jpeg',
    fit: 'cover',
    position: 'top',
    quality: 82,
  });

  return {
    src: image.src,
    width: SOCIAL_COVER_WIDTH,
    height: SOCIAL_COVER_HEIGHT,
    alt: photo.alt,
  };
}

export async function generateOptimizedPortrait(
  photo: PhotoData,
  context: MediaContext = { document: 'src/content/home.yml', field: 'hero.image' }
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

export async function generateFaviconBuffer(
  photo: PhotoData,
  context: MediaContext = { document: 'src/content/site.yml', field: 'logo' },
  rootDir: string = process.cwd()
): Promise<Buffer> {
  const assetKey = validateLogicalMediaPath(photo.src, context);
  await resolveMediaAsset(photo.src, context);

  const mediaRoot = path.resolve(rootDir, 'src', 'assets', 'media');
  const relativeFromRoot = assetKey.slice(1); // drop leading slash
  const absoluteFile = path.resolve(rootDir, relativeFromRoot);

  if (!absoluteFile.startsWith(`${mediaRoot}${path.sep}`)) {
    throw new MediaResolutionError('Resolved favicon source escapes media directory', {
      mediaPath: photo.src,
      ...context,
    });
  }

  const { default: sharp } = await import('sharp');
  return sharp(absoluteFile)
    .rotate()
    .resize(FAVICON_SIZE, FAVICON_SIZE, {
      fit: 'contain',
      background: FAVICON_BACKGROUND,
    })
    .png()
    .toBuffer();
}

export function getFaviconHref(): string {
  return FAVICON_PATH;
}
