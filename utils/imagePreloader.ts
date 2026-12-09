import { PORTFOLIO, SITE_IMAGES, VERTICALS } from '../constants';

export type ProtectedMediaSource = ImageBitmap | HTMLImageElement;

const MEDIA_CACHE = new Map<string, ProtectedMediaSource>();
const FAILED_URLS = new Set<string>();
const IN_FLIGHT = new Map<string, Promise<ProtectedMediaSource | null>>();

function stripExtension(urlPath: string): string {
  return urlPath.replace(/\.[^/.]+$/, '').toLowerCase();
}

const CONFIGURED_URL_BY_BASE = new Map<string, string>();
[
  ...Object.values(SITE_IMAGES),
  ...VERTICALS.map((v) => v.image),
  ...PORTFOLIO.map((p) => p.image),
].forEach((url) => {
  if (url) {
    CONFIGURED_URL_BY_BASE.set(stripExtension(url), url);
  }
});

async function decodeBlobToMedia(blob: Blob): Promise<ProtectedMediaSource | null> {
  if (typeof window !== 'undefined' && typeof window.createImageBitmap === 'function') {
    try {
      return await window.createImageBitmap(blob);
    } catch {
      // Fallback to offscreen HTMLImageElement
    }
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = 'async';

    const cleanup = () => {
      URL.revokeObjectURL(objectUrl);
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => {
            cleanup();
            resolve(img);
          })
          .catch(() => {
            cleanup();
            resolve(img);
          });
      } else {
        cleanup();
        resolve(img);
      }
    };

    img.onerror = () => {
      cleanup();
      resolve(null);
    };

    img.src = objectUrl;
  });
}

export function getCachedProtectedImage(url?: string): ProtectedMediaSource | null {
  if (!url) return null;
  return MEDIA_CACHE.get(url) ?? null;
}

export function isImagePreloaded(url?: string): boolean {
  return Boolean(url && MEDIA_CACHE.has(url));
}

/**
 * Fetches a high-resolution lossless image via protected request headers
 * and decodes it in memory without attaching an <img src> URL to the DOM.
 */
export async function loadProtectedImage(url: string): Promise<ProtectedMediaSource | null> {
  const cached = MEDIA_CACHE.get(url);
  if (cached) return cached;
  if (FAILED_URLS.has(url)) return null;

  const existing = IN_FLIGHT.get(url);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const res = await fetch(url, {
        method: 'GET',
        credentials: 'same-origin',
        headers: {
          'X-Tassk-Media': '1',
          Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*',
        },
      });

      if (!res.ok) {
        FAILED_URLS.add(url);
        return null;
      }

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.startsWith('image/')) {
        FAILED_URLS.add(url);
        return null;
      }

      const blob = await res.blob();
      const decoded = await decodeBlobToMedia(blob);
      if (!decoded) {
        FAILED_URLS.add(url);
        return null;
      }

      MEDIA_CACHE.set(url, decoded);
      return decoded;
    } catch {
      FAILED_URLS.add(url);
      return null;
    } finally {
      IN_FLIGHT.delete(url);
    }
  })();

  IN_FLIGHT.set(url, promise);
  return promise;
}

/**
 * Discovers all existing high-resolution site images from /api/images/manifest
 * and preloads + decodes their protected lossless versions into memory
 * alongside the initial website loading screen.
 */
export async function preloadSiteImages(options?: {
  timeoutMs?: number;
  concurrency?: number;
}): Promise<void> {
  const timeoutMs = options?.timeoutMs ?? 5500;
  const concurrency = options?.concurrency ?? 6;

  let urls: string[] = [];
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2000);
    const res = await fetch('/api/images/manifest', { signal: controller.signal });
    window.clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as { images?: string[] };
      if (Array.isArray(data.images)) {
        urls = Array.from(
          new Set(
            data.images.map(
              (manifestUrl) => CONFIGURED_URL_BY_BASE.get(stripExtension(manifestUrl)) ?? manifestUrl
            )
          )
        );
      }
    }
  } catch {
    return;
  }

  if (urls.length === 0) return;

  // Prioritize above-the-fold / primary page images first, then portfolio gallery items
  const prioritized = [...urls].sort((a, b) => {
    const rank = (u: string) => {
      const lower = u.toLowerCase();
      if (lower.includes('/hm')) return 0;
      if (lower.includes('/vr')) return 1;
      if (lower.includes('/ld')) return 2;
      return 3;
    };
    return rank(a) - rank(b);
  });

  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, prioritized.length) }, async () => {
    while (cursor < prioritized.length) {
      const nextUrl = prioritized[cursor++];
      await loadProtectedImage(nextUrl);
    }
  });

  // Never block the user past timeoutMs even if dozens of huge high-res photos are queued
  await Promise.race([
    Promise.all(workers),
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, timeoutMs);
    }),
  ]);
}
