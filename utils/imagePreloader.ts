import { PORTFOLIO, SITE_IMAGES, VERTICALS } from '../constants';

export type ProtectedMediaSource = ImageBitmap | HTMLImageElement;

interface ManifestPayload {
  images?: string[];
  byCode?: Record<string, string>;
}

const MEDIA_CACHE = new Map<string, ProtectedMediaSource>();
const IN_FLIGHT = new Map<string, Promise<ProtectedMediaSource | null>>();

let manifestPromise: Promise<Map<string, string> | null> | null = null;
let manifestByCode: Map<string, string> | null = null;

function getBaseNameLower(urlPath: string): string {
  const clean = urlPath.split('?')[0].split('#')[0];
  const filename = clean.split('/').pop() || clean;
  return filename.replace(/\.[^/.]+$/, '').toLowerCase();
}

const ALL_CONFIGURED_URLS = [
  ...Object.values(SITE_IMAGES),
  ...VERTICALS.map((v) => v.image),
  ...PORTFOLIO.map((p) => p.image),
].filter(Boolean);

async function fetchManifestFrom(endpoint: string): Promise<Map<string, string> | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 1200);
    const res = await fetch(endpoint, { signal: controller.signal, cache: 'no-cache' });
    window.clearTimeout(timer);

    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return null;
    }

    const data = (await res.json()) as ManifestPayload;
    const map = new Map<string, string>();

    if (data.byCode && typeof data.byCode === 'object') {
      for (const [code, url] of Object.entries(data.byCode)) {
        if (typeof url === 'string' && url) {
          map.set(code.toLowerCase(), url);
        }
      }
    }

    if (Array.isArray(data.images)) {
      for (const url of data.images) {
        if (typeof url === 'string' && url) {
          const code = getBaseNameLower(url);
          if (!map.has(code)) {
            map.set(code, url);
          }
        }
      }
    }

    return map;
  } catch {
    return null;
  }
}

async function ensureManifest(): Promise<Map<string, string> | null> {
  if (manifestByCode !== null) return manifestByCode;
  if (manifestPromise) return manifestPromise;

  manifestPromise = (async () => {
    // Try static build manifest first (works on both static hosts like tassk.co.in AND Express server.ts)
    let result = await fetchManifestFrom('/images-manifest.json');
    if (!result) {
      result = await fetchManifestFrom('/api/images/manifest');
    }
    manifestByCode = result;
    return result;
  })();

  return manifestPromise;
}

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

async function fetchSingleProtectedBlob(url: string): Promise<Blob | null> {
  try {
    const res = await fetch(url, {
      method: 'GET',
      credentials: 'same-origin',
      headers: {
        'X-Tassk-Media': '1',
        Accept: 'image/webp,image/png,image/jpeg,image/avif,*/*',
      },
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) return null;
    return await res.blob();
  } catch {
    return null;
  }
}

export function getCachedProtectedImage(url?: string): ProtectedMediaSource | null {
  if (!url) return null;
  return MEDIA_CACHE.get(getBaseNameLower(url)) ?? MEDIA_CACHE.get(url) ?? null;
}

export function isImagePreloaded(url?: string): boolean {
  return Boolean(getCachedProtectedImage(url));
}

/**
 * Resolves the exact real URL from the site manifest (avoiding 404 storms for empty slots),
 * fetches the lossless-compressed image with protected headers, and decodes it in RAM.
 */
export async function loadProtectedImage(url: string): Promise<ProtectedMediaSource | null> {
  const code = getBaseNameLower(url);
  const cached = MEDIA_CACHE.get(code) ?? MEDIA_CACHE.get(url);
  if (cached) return cached;

  const existing = IN_FLIGHT.get(code);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const manifest = await ensureManifest();

      // If manifest is present, skip unuploaded slots in 0ms (zero wasted 404 network requests!)
      let targetUrl = url;
      if (manifest) {
        const resolved = manifest.get(code);
        if (!resolved) {
          return null;
        }
        targetUrl = resolved;
      }

      const blob = await fetchSingleProtectedBlob(targetUrl);
      if (!blob) return null;

      const decoded = await decodeBlobToMedia(blob);
      if (!decoded) return null;

      MEDIA_CACHE.set(code, decoded);
      MEDIA_CACHE.set(url, decoded);
      MEDIA_CACHE.set(targetUrl, decoded);
      return decoded;
    } catch {
      return null;
    } finally {
      IN_FLIGHT.delete(code);
    }
  })();

  IN_FLIGHT.set(code, promise);
  return promise;
}

function getImagePriorityRank(code: string): number {
  if (code === 'hm01' || code === 'hm02') return 0;
  if (code === 'vr01') return 1;
  if (code.startsWith('pf')) {
    const num = parseInt(code.slice(2), 10);
    if (!Number.isNaN(num) && num <= 3) return 1;
    return 3;
  }
  if (code.startsWith('vr') || code.startsWith('ld')) return 2;
  return 3;
}

async function runPool(urls: string[], concurrency: number): Promise<void> {
  if (urls.length === 0) return;
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, urls.length) }, async () => {
    while (cursor < urls.length) {
      const nextUrl = urls[cursor++];
      await loadProtectedImage(nextUrl);
    }
  });
  await Promise.all(workers);
}

/**
 * Discovers all existing high-resolution site images from the manifest
 * and preloads + decodes first-visible priority images WITH the initial loading screen
 * while streaming remaining slides immediately in parallel.
 */
export async function preloadSiteImages(options?: {
  timeoutMs?: number;
  concurrency?: number;
}): Promise<void> {
  const timeoutMs = options?.timeoutMs ?? 2800;
  const concurrency = options?.concurrency ?? 8;

  const work = (async () => {
    const manifest = await ensureManifest();

    let urlsToLoad: string[] = [];
    if (manifest) {
      urlsToLoad = Array.from(new Set(manifest.values()));
    } else {
      // Fallback only if deployed without manifest: probe only primary home tiles
      urlsToLoad = ALL_CONFIGURED_URLS.filter((u) => getImagePriorityRank(getBaseNameLower(u)) <= 1);
    }

    if (urlsToLoad.length === 0) return;

    const sorted = [...urlsToLoad].sort(
      (a, b) => getImagePriorityRank(getBaseNameLower(a)) - getImagePriorityRank(getBaseNameLower(b))
    );

    const criticalUrls = sorted.filter((u) => getImagePriorityRank(getBaseNameLower(u)) <= 1);
    const secondaryUrls = sorted.filter((u) => getImagePriorityRank(getBaseNameLower(u)) > 1);

    await runPool(criticalUrls, Math.min(6, concurrency));

    if (secondaryUrls.length > 0) {
      void runPool(secondaryUrls, Math.min(6, concurrency));
    }
  })();

  // Single hard outer timeout covering BOTH manifest discovery and priority image loading
  await Promise.race([
    work,
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, timeoutMs);
    }),
  ]);
}
