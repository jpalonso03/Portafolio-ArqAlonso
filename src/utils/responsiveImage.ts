export type ImageVariant = 'stage' | 'cover' | 'thumb' | 'zoom';

export interface ResponsiveImageMeta {
  sm: string;
  md: string;
  full: string;
  jpg: string;
  smW: number;
  mdW: number;
  fullW: number;
  srcSet: string;
  isBookAsset: boolean;
}

interface ConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
}

let webpSupportedCache: boolean | null = null;

export function supportsWebP(): boolean {
  if (webpSupportedCache !== null) return webpSupportedCache;
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    webpSupportedCache =
      canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    webpSupportedCache = false;
  }
  return webpSupportedCache;
}

export function isConstrainedConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: ConnectionLike })
    .connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g';
}

export function assetUrl(path: string): string {
  if (!path || /^(?:https?:|data:|blob:)/i.test(path)) return path;
  const clean = path.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || './';
  return base.endsWith('/') ? `${base}${clean}` : `${base}/${clean}`;
}

export function isBookJpgAsset(src?: string): src is string {
  return Boolean(src && /(?:^|\/)assets\/book(?:_en)?\/.+\.jpg$/i.test(src));
}

export function getResponsiveImageMeta(
  src: string,
  variant: ImageVariant = 'stage'
): ResponsiveImageMeta {
  if (!isBookJpgAsset(src)) {
    return {
      sm: src,
      md: src,
      full: src,
      jpg: src,
      smW: 800,
      mdW: 1400,
      fullW: 2471,
      srcSet: src,
      isBookAsset: false,
    };
  }

  const stem = src.slice(0, -4);
  const isFull = /_full\.jpg$/i.test(src);
  const isS02Half = /\/s02_(?:left|right)\.jpg$/i.test(src);
  const isS02Full = /\/s02_full\.jpg$/i.test(src);
  const isCover = /\/cover\.jpg$/i.test(src);
  const isProj = /\/proj_\d+\.jpg$/i.test(src);

  const smW = isFull ? 1400 : 800;
  const mdW = isFull ? (isS02Full ? 1600 : 2400) : isS02Half ? 1000 : 1400;
  const fullW = isFull
    ? isS02Full
      ? 2344
      : 4883
    : isS02Half
      ? 1186
      : isCover
        ? 1518
        : isProj
          ? 1600
          : 2471;

  const sm = `${stem}_sm.webp`;
  const md = `${stem}_md.webp`;
  const full = `${stem}.webp`;

  let srcSet: string;
  if (variant === 'thumb') {
    srcSet = `${sm} ${smW}w, ${md} ${mdW}w`;
  } else if (variant === 'zoom') {
    srcSet = `${md} ${mdW}w, ${full} ${fullW}w`;
  } else {
    srcSet = `${sm} ${smW}w, ${md} ${mdW}w, ${full} ${fullW}w`;
  }

  return {
    sm,
    md,
    full,
    jpg: src,
    smW,
    mdW,
    fullW,
    srcSet,
    isBookAsset: true,
  };
}

export function pickOptimalImageUrl(
  src?: string,
  variant: ImageVariant = 'stage'
): string | undefined {
  if (!src) return undefined;
  if (!isBookJpgAsset(src) || !supportsWebP()) return src;

  const meta = getResponsiveImageMeta(src, variant);
  const constrained = isConstrainedConnection();

  if (variant === 'thumb') {
    return meta.sm;
  }

  if (constrained) {
    return meta.sm;
  }

  if (variant === 'zoom') {
    return meta.full;
  }

  if (typeof window === 'undefined') {
    return meta.md;
  }

  const vw = window.innerWidth;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

  if (variant === 'cover') {
    const cssW = Math.min(vw - 32, 760);
    const needed = cssW * dpr;
    if (vw < 768 && needed <= meta.smW * 1.05) return meta.sm;
    if (needed <= meta.mdW * 1.05) return meta.md;
    return meta.full;
  }

  // Spread page stage
  const cssW = vw < 768 ? Math.min(vw - 24, 540) : Math.min(vw * 0.46, 630);
  const needed = cssW * dpr;
  if (vw < 768 && needed <= meta.smW * 1.05) return meta.sm;
  if (needed <= meta.mdW * 1.08) return meta.md;
  return meta.full;
}
