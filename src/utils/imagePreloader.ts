import { BookSpread, Language } from '../types/portfolio';
import {
  assetUrl,
  ImageVariant,
  isConstrainedConnection,
  pickOptimalImageUrl,
} from './responsiveImage';

const MAX_DECODED_CACHE = 12;
const decodedCache = new Map<string, HTMLImageElement>();
const inFlight = new Map<string, Promise<void>>();
const backgroundStartedLangs = new Set<Language>();

export const PROJECT_THUMBNAILS = [
  assetUrl('/assets/book/proj_01.jpg'),
  assetUrl('/assets/book/proj_02.jpg'),
  assetUrl('/assets/book/proj_03.jpg'),
  assetUrl('/assets/book/proj_04.jpg'),
];

function rememberDecoded(key: string, img: HTMLImageElement): void {
  if (decodedCache.has(key)) {
    decodedCache.delete(key);
  }
  decodedCache.set(key, img);
  while (decodedCache.size > MAX_DECODED_CACHE) {
    const oldestKey = decodedCache.keys().next().value;
    if (oldestKey !== undefined) {
      decodedCache.delete(oldestKey);
    } else {
      break;
    }
  }
}

export function isImageReady(
  src?: string,
  variant: ImageVariant = 'stage'
): boolean {
  if (!src) return true;
  const resolved = pickOptimalImageUrl(src, variant) || src;
  return decodedCache.has(resolved) || decodedCache.has(src);
}

export function preloadImage(
  src?: string,
  variant: ImageVariant = 'stage'
): Promise<void> {
  if (!src) return Promise.resolve();
  const resolved = pickOptimalImageUrl(src, variant) || src;
  if (decodedCache.has(resolved)) {
    // Refresh LRU position without re-decoding
    const existingImg = decodedCache.get(resolved)!;
    rememberDecoded(resolved, existingImg);
    return Promise.resolve();
  }

  const existing = inFlight.get(resolved);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const loadUrl = (url: string, allowJpgFallback: boolean) => {
      const img = new Image();
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';

      const finish = () => {
        rememberDecoded(url, img);
        if (url !== resolved) {
          rememberDecoded(resolved, img);
        }
        inFlight.delete(resolved);
        resolve();
      };

      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(finish).catch(finish);
        } else {
          finish();
        }
      };

      img.onerror = () => {
        if (allowJpgFallback && url !== src) {
          loadUrl(src, false);
          return;
        }
        inFlight.delete(resolved);
        resolve();
      };

      img.src = url;
    };

    loadUrl(resolved, resolved !== src);
  });

  inFlight.set(resolved, promise);
  return promise;
}

export function getSpreadPageUrls(
  spread?: BookSpread,
  lang: Language = 'es'
): string[] {
  if (!spread) return [];
  if (spread.isCover) {
    const cover =
      lang === 'en' && spread.coverImageEn
        ? spread.coverImageEn
        : spread.coverImage;
    return cover ? [cover] : [];
  }
  const urls: string[] = [];
  const left =
    lang === 'en' && spread.leftImageEn ? spread.leftImageEn : spread.leftImage;
  const right =
    lang === 'en' && spread.rightImageEn
      ? spread.rightImageEn
      : spread.rightImage;
  if (left) urls.push(left);
  if (right) urls.push(right);
  return urls;
}

export function isSpreadReady(
  spread?: BookSpread,
  lang: Language = 'es'
): boolean {
  const variant: ImageVariant = spread?.isCover ? 'cover' : 'stage';
  return getSpreadPageUrls(spread, lang).every((url) =>
    isImageReady(url, variant)
  );
}

export function preloadSpread(
  spread?: BookSpread,
  lang: Language = 'es'
): Promise<void> {
  const variant: ImageVariant = spread?.isCover ? 'cover' : 'stage';
  const urls = getSpreadPageUrls(spread, lang);
  if (urls.length === 0) return Promise.resolve();
  return Promise.all(urls.map((u) => preloadImage(u, variant))).then(
    () => undefined
  );
}

export function warmNeighbors(
  spreads: BookSpread[],
  currentIndex: number,
  lang: Language = 'es'
): void {
  const constrained = isConstrainedConnection();
  const priorityIndices = constrained
    ? [currentIndex, currentIndex + 1, currentIndex - 1]
    : [currentIndex, currentIndex + 1, currentIndex - 1, currentIndex + 2];

  // When on Cover or Index on normal connections, prioritize CV, Index, and project openers
  if (!constrained && currentIndex <= 2) {
    for (const id of [
      'cv',
      'indice',
      'fiuba-1',
      'torre-1',
      'hotel-1',
      'centro-1',
    ]) {
      const idx = spreads.findIndex((s) => s.id === id);
      if (idx >= 0 && !priorityIndices.includes(idx)) {
        priorityIndices.push(idx);
      }
    }
  }

  for (const idx of priorityIndices) {
    if (idx >= 0 && idx < spreads.length) {
      void preloadSpread(spreads[idx], lang);
    }
  }

  // Warm crisp overview thumbnails lightly (small 800w WebP ~45-90KB)
  if (!constrained && currentIndex === 0) {
    for (const thumb of PROJECT_THUMBNAILS) {
      void preloadImage(thumb, 'thumb');
    }
  }
}

export function startBackgroundPreload(
  spreads: BookSpread[],
  lang: Language = 'es'
): void {
  if (isConstrainedConnection()) return;
  if (backgroundStartedLangs.has(lang)) return;
  backgroundStartedLangs.add(lang);

  const queue: Array<{ url: string; variant: ImageVariant }> = [];
  for (const spread of spreads) {
    const variant: ImageVariant = spread.isCover ? 'cover' : 'stage';
    for (const url of getSpreadPageUrls(spread, lang)) {
      queue.push({ url, variant });
    }
  }
  for (const thumb of PROJECT_THUMBNAILS) {
    queue.push({ url: thumb, variant: 'thumb' });
  }

  const runQueue = async () => {
    const concurrency = 2;
    let cursor = 0;

    const worker = async () => {
      while (cursor < queue.length) {
        const item = queue[cursor++];
        if (!isImageReady(item.url, item.variant)) {
          await preloadImage(item.url, item.variant);
        }
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
  };

  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    (
      window as Window & {
        requestIdleCallback: (
          cb: () => void,
          opts?: { timeout: number }
        ) => number;
      }
    ).requestIdleCallback(
      () => {
        void runQueue();
      },
      { timeout: 800 }
    );
  } else {
    setTimeout(() => {
      void runQueue();
    }, 300);
  }
}
