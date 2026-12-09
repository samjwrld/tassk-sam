import type { Request, Response, NextFunction } from 'express';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

type SharpFn = typeof import('sharp')['default'];
let sharpLoader: Promise<SharpFn | null> | null = null;

async function getSharp(): Promise<SharpFn | null> {
  if (!sharpLoader) {
    sharpLoader = import('sharp')
      .then((mod) => (mod.default ?? mod) as unknown as SharpFn)
      .catch((err) => {
        console.warn('[lossless-images] sharp unavailable, using passthrough/lossless metadata stripping:', err);
        return null;
      });
  }
  return sharpLoader;
}

const SUPPORTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff'];

const ALLOWED_EXTERNAL_HOSTS = ['boldblank.com'];

export function isAllowedExternalUrl(rawUrl: string | undefined): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_EXTERNAL_HOSTS.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`)
    );
  } catch {
    return false;
  }
}

export function applyAllowedCorsHeaders(req: Request, res: Response): boolean {
  const origin = req.headers.origin;
  if (isAllowedExternalUrl(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin!);
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'X-Tassk-Media, Accept');
    res.setHeader('Vary', 'Origin, Accept, X-Tassk-Media');
    return true;
  }
  return false;
}

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.tif': 'image/tiff',
  '.tiff': 'image/tiff',
};

interface CachedImage {
  buffer: Buffer;
  contentType: string;
  etag: string;
  originalSize: number;
  compressedSize: number;
}

const MAX_MEMORY_CACHE_BYTES = 128 * 1024 * 1024; // 128 MB in-memory LRU cache

/**
 * Strips non-essential JPEG metadata segments (EXIF, XMP, IPTC, comments)
 * without re-encoding entropy-coded image data — 100% bit-exact lossless.
 * Preserves JFIF (APP0) and ICC color profiles (APP2).
 */
function stripJpegMetadataLossless(input: Buffer): Buffer | null {
  if (input.length < 4 || input[0] !== 0xff || input[1] !== 0xd8) {
    return null;
  }

  const chunks: Buffer[] = [input.subarray(0, 2)]; // SOI
  let offset = 2;

  while (offset + 1 < input.length) {
    if (input[offset] !== 0xff) {
      return null;
    }

    // Skip padding 0xFF bytes
    while (offset < input.length && input[offset] === 0xff) {
      offset++;
    }
    if (offset >= input.length) break;

    const marker = input[offset];
    offset++;

    // Start of Scan (0xDA): copy marker + rest of file untouched
    if (marker === 0xda) {
      chunks.push(Buffer.from([0xff, marker]));
      chunks.push(input.subarray(offset));
      return Buffer.concat(chunks);
    }

    // End of Image (0xD9) or standalone markers
    if (marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      chunks.push(Buffer.from([0xff, marker]));
      continue;
    }

    if (offset + 2 > input.length) {
      return null;
    }

    const segmentLength = input.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > input.length) {
      return null;
    }

    // Drop APP1 (EXIF/XMP), APP3-APP15 (Photoshop/IPTC/etc.), COM (0xFE)
    // Keep APP0 (0xE0 JFIF), APP2 (0xE2 ICC profile), and all image tables/headers
    const isRemovableMetadata =
      marker === 0xe1 ||
      (marker >= 0xe3 && marker <= 0xef) ||
      marker === 0xfe;

    if (!isRemovableMetadata) {
      chunks.push(Buffer.from([0xff, marker]));
      chunks.push(input.subarray(offset, offset + segmentLength));
    }

    offset += segmentLength;
  }

  return null;
}

async function findByBaseNameRecursive(
  rootDir: string,
  targetBaseLower: string,
  currentDir = rootDir
): Promise<string | null> {
  let dirEntries;
  try {
    dirEntries = await fs.readdir(currentDir, { withFileTypes: true });
  } catch {
    return null;
  }

  for (const entry of dirEntries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isFile()) {
      const entryParsed = path.parse(entry.name);
      if (
        entryParsed.name.toLowerCase() === targetBaseLower &&
        SUPPORTED_EXTENSIONS.includes(entryParsed.ext.toLowerCase())
      ) {
        return fullPath;
      }
    }
  }

  for (const entry of dirEntries) {
    if (entry.name.startsWith('.')) continue;
    if (entry.isDirectory()) {
      const found = await findByBaseNameRecursive(
        rootDir,
        targetBaseLower,
        path.join(currentDir, entry.name)
      );
      if (found) return found;
    }
  }

  return null;
}

async function resolveImageFile(imagesRootDir: string, requestedRelPath: string): Promise<string | null> {
  const normalizedRoot = path.resolve(imagesRootDir);
  const rootWithSep = normalizedRoot.endsWith(path.sep) ? normalizedRoot : `${normalizedRoot}${path.sep}`;

  let decodedRelPath: string;
  try {
    decodedRelPath = decodeURIComponent(requestedRelPath);
  } catch {
    return null;
  }

  const candidatePath = path.resolve(normalizedRoot, decodedRelPath.replace(/^\/+/, ''));
  if (!candidatePath.startsWith(rootWithSep)) {
    return null;
  }

  // 1. Exact path match
  try {
    const stat = await fs.stat(candidatePath);
    if (stat.isFile()) {
      const ext = path.extname(candidatePath).toLowerCase();
      if (SUPPORTED_EXTENSIONS.includes(ext)) {
        return candidatePath;
      }
    }
  } catch {
    // Fall through to extension-flexible matching
  }

  // 2. Flexible extension & case-insensitive lookup in target folder and subfolders of public/images
  const parsed = path.parse(candidatePath);
  for (const ext of SUPPORTED_EXTENSIONS) {
    const altPath = path.join(parsed.dir, `${parsed.name}${ext}`);
    if (!altPath.startsWith(rootWithSep)) continue;
    try {
      const stat = await fs.stat(altPath);
      if (stat.isFile()) {
        return altPath;
      }
    } catch {
      // Try next extension
    }
  }

  const targetBaseLower = parsed.name.toLowerCase();
  const recursiveMatch = await findByBaseNameRecursive(normalizedRoot, targetBaseLower);
  if (recursiveMatch && recursiveMatch.startsWith(rootWithSep)) {
    return recursiveMatch;
  }

  // 3. Also check public/ root in case user dropped HM01.jpg directly in public/
  const publicRoot = path.dirname(normalizedRoot);
  const publicRootWithSep = publicRoot.endsWith(path.sep) ? publicRoot : `${publicRoot}${path.sep}`;
  try {
    const publicEntries = await fs.readdir(publicRoot, { withFileTypes: true });
    for (const entry of publicEntries) {
      if (!entry.isFile()) continue;
      const entryParsed = path.parse(entry.name);
      if (
        entryParsed.name.toLowerCase() === targetBaseLower &&
        SUPPORTED_EXTENSIONS.includes(entryParsed.ext.toLowerCase())
      ) {
        const matchedPath = path.join(publicRoot, entry.name);
        if (matchedPath.startsWith(publicRootWithSep)) {
          return matchedPath;
        }
      }
    }
  } catch {
    // Ignore
  }

  return null;
}

async function compressLossless(
  filePath: string,
  acceptHeader: string
): Promise<{ buffer: Buffer; contentType: string; originalSize: number }> {
  const originalBuffer = await fs.readFile(filePath);
  const originalSize = originalBuffer.length;
  const ext = path.extname(filePath).toLowerCase();
  const originalMime = MIME_BY_EXT[ext] || 'application/octet-stream';

  const supportsWebp = acceptHeader.includes('image/webp');
  const supportsAvif = acceptHeader.includes('image/avif');

  const isJpeg = ext === '.jpg' || ext === '.jpeg';
  const isTiff = ext === '.tif' || ext === '.tiff';

  // Baseline candidate: original file (or browser-compatible lossless WebP/PNG if TIFF)
  let bestBuffer = originalBuffer;
  let bestMime = originalMime;

  try {
    const sharp = await getSharp();

    if (!sharp) {
      if (isJpeg) {
        const stripped = stripJpegMetadataLossless(originalBuffer);
        if (stripped && stripped.length < bestBuffer.length) {
          bestBuffer = stripped;
          bestMime = 'image/jpeg';
        }
      }
      return { buffer: bestBuffer, contentType: bestMime, originalSize };
    }

    const meta = await sharp(originalBuffer, { limitInputPixels: false }).metadata();
    const needsOrientationBake = Boolean(meta.orientation && meta.orientation !== 1);

    if (isJpeg) {
      // For JPEGs, strip bloated EXIF/XMP/IPTC metadata strictly losslessly (zero re-encoding)
      if (!needsOrientationBake) {
        const stripped = stripJpegMetadataLossless(originalBuffer);
        if (stripped && stripped.length < bestBuffer.length) {
          bestBuffer = stripped;
          bestMime = 'image/jpeg';
        }
      }

      // Also check lossless WebP if browser accepts it — only keep if genuinely smaller
      if (supportsWebp && originalSize <= 18 * 1024 * 1024) {
        const webpBuf = await sharp(originalBuffer, { limitInputPixels: false })
          .rotate()
          .webp({ lossless: true, effort: 6 })
          .toBuffer();
        if (webpBuf.length < bestBuffer.length) {
          bestBuffer = webpBuf;
          bestMime = 'image/webp';
        }
      }
    } else {
      // PNG, WebP, AVIF, TIFF: run true lossless encoders and pick the smallest byte output
      const pipeline = () => sharp(originalBuffer, { limitInputPixels: false }).rotate();
      const tasks: Array<Promise<{ buffer: Buffer; mime: string }>> = [];

      if (supportsWebp) {
        tasks.push(
          pipeline()
            .webp({ lossless: true, effort: 6 })
            .toBuffer()
            .then((buffer) => ({ buffer, mime: 'image/webp' }))
        );
      }

      // Lossless AVIF gives great ratios on clean graphics/photos; cap input size to keep first-hit latency fast
      if (supportsAvif && originalSize <= 10 * 1024 * 1024) {
        tasks.push(
          pipeline()
            .avif({ lossless: true, effort: 4 })
            .toBuffer()
            .then((buffer) => ({ buffer, mime: 'image/avif' }))
        );
      }

      if (ext === '.png' || isTiff || !supportsWebp) {
        tasks.push(
          pipeline()
            .png({ compressionLevel: 9, effort: 10, adaptiveFiltering: true })
            .toBuffer()
            .then((buffer) => ({ buffer, mime: 'image/png' }))
        );
      }

      const results = await Promise.allSettled(tasks);
      if (isTiff) {
        // Browsers do not natively render TIFF — always pick the smallest web-compatible lossless result
        bestBuffer = Buffer.alloc(0);
      }

      for (const res of results) {
        if (res.status === 'fulfilled') {
          if (bestBuffer.length === 0 || res.value.buffer.length < bestBuffer.length) {
            bestBuffer = res.value.buffer;
            bestMime = res.value.mime;
          }
        }
      }

      if (bestBuffer.length === 0) {
        bestBuffer = originalBuffer;
        bestMime = originalMime;
      }
    }
  } catch (err) {
    console.warn(`[lossless-images] Falling back to original for ${path.basename(filePath)}:`, err);
    bestBuffer = originalBuffer;
    bestMime = originalMime;
  }

  return {
    buffer: bestBuffer,
    contentType: bestMime,
    originalSize,
  };
}

export function createLosslessImageMiddleware(imagesRootDir: string) {
  const diskCacheDir = path.join(process.cwd(), '.cache', 'lossless-images');
  const memoryCache = new Map<string, CachedImage>();
  const inFlight = new Map<string, Promise<CachedImage>>();
  let memoryCacheBytes = 0;

  const setMemoryCache = (key: string, entry: CachedImage) => {
    if (entry.buffer.length > MAX_MEMORY_CACHE_BYTES / 2) return;
    if (memoryCache.has(key)) {
      memoryCacheBytes -= memoryCache.get(key)!.buffer.length;
      memoryCache.delete(key);
    }
    while (memoryCacheBytes + entry.buffer.length > MAX_MEMORY_CACHE_BYTES && memoryCache.size > 0) {
      const oldestKey = memoryCache.keys().next().value;
      if (!oldestKey) break;
      memoryCacheBytes -= memoryCache.get(oldestKey)!.buffer.length;
      memoryCache.delete(oldestKey);
    }
    memoryCache.set(key, entry);
    memoryCacheBytes += entry.buffer.length;
  };

  const getOrBuildCompressed = async (
    filePath: string,
    acceptHeader: string
  ): Promise<CachedImage> => {
    const stat = await fs.stat(filePath);
    const tier = acceptHeader.includes('image/avif')
      ? 'avif-webp'
      : acceptHeader.includes('image/webp')
        ? 'webp'
        : 'orig';

    const hash = crypto
      .createHash('sha1')
      .update(`${filePath}:${stat.mtimeMs}:${stat.size}:${tier}`)
      .digest('hex');

    const memHit = memoryCache.get(hash);
    if (memHit) {
      // Refresh LRU position
      memoryCache.delete(hash);
      memoryCache.set(hash, memHit);
      return memHit;
    }

    const existingPromise = inFlight.get(hash);
    if (existingPromise) {
      return existingPromise;
    }

    const buildPromise = (async () => {
      const metaPath = path.join(diskCacheDir, `${hash}.json`);
      const dataPath = path.join(diskCacheDir, `${hash}.bin`);

      // Try disk cache first
      try {
        const [metaRaw, buffer] = await Promise.all([
          fs.readFile(metaPath, 'utf8'),
          fs.readFile(dataPath),
        ]);
        const meta = JSON.parse(metaRaw) as {
          contentType: string;
          etag: string;
          originalSize: number;
          compressedSize: number;
        };
        const entry: CachedImage = {
          buffer,
          contentType: meta.contentType,
          etag: meta.etag,
          originalSize: meta.originalSize,
          compressedSize: meta.compressedSize,
        };
        setMemoryCache(hash, entry);
        return entry;
      } catch {
        // Disk cache miss — compress losslessly now
      }

      const { buffer, contentType, originalSize } = await compressLossless(filePath, acceptHeader);
      const etag = `"lossless-${hash.slice(0, 16)}"`;
      const entry: CachedImage = {
        buffer,
        contentType,
        etag,
        originalSize,
        compressedSize: buffer.length,
      };

      setMemoryCache(hash, entry);

      // Persist to disk cache asynchronously
      fs.mkdir(diskCacheDir, { recursive: true })
        .then(() =>
          Promise.all([
            fs.writeFile(dataPath, buffer),
            fs.writeFile(
              metaPath,
              JSON.stringify({
                contentType,
                etag,
                originalSize,
                compressedSize: buffer.length,
              })
            ),
          ])
        )
        .catch(() => {
          // Ignore non-fatal disk cache write errors
        });

      return entry;
    })();

    inFlight.set(hash, buildPromise);
    try {
      return await buildPromise;
    } finally {
      inFlight.delete(hash);
    }
  };

  return async (req: Request, res: Response, next: NextFunction) => {
    const isAllowedOrigin = applyAllowedCorsHeaders(req, res);

    if (req.method === 'OPTIONS') {
      if (isAllowedOrigin) {
        res.status(204).end();
      } else {
        res.status(403).end();
      }
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }

    // Block direct browser navigation ("Open Image in New Tab"), unauthorized hotlinking, and direct URL downloads
    const fetchDest = String(req.headers['sec-fetch-dest'] || '').toLowerCase();
    const fetchMode = String(req.headers['sec-fetch-mode'] || '').toLowerCase();
    const hasAppMediaHeader = req.headers['x-tassk-media'] === '1';
    const isAllowedReferer = isAllowedExternalUrl(req.headers.referer);

    const requestOrigin = req.headers.origin;
    const requestHost = (req.headers.host || '').toLowerCase();
    let isForeignOrigin = false;
    if (requestOrigin) {
      try {
        const originHost = new URL(requestOrigin).host.toLowerCase();
        isForeignOrigin = Boolean(requestHost && originHost !== requestHost && !isAllowedOrigin);
      } catch {
        isForeignOrigin = true;
      }
    }

    const isTrustedExternalSite =
      (isAllowedOrigin || isAllowedReferer) &&
      fetchDest !== 'document' &&
      fetchMode !== 'navigate';

    const isSameOriginAppRequest =
      hasAppMediaHeader &&
      !isForeignOrigin &&
      fetchDest !== 'document' &&
      fetchMode !== 'navigate';

    if (!isSameOriginAppRequest && !isTrustedExternalSite) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(403).type('text/plain').send('Direct image downloads are disabled.');
      return;
    }

    const filePath = await resolveImageFile(imagesRootDir, req.path);
    if (!filePath) {
      res.status(404).end();
      return;
    }

    try {
      const acceptHeader = req.headers.accept || '';
      const entry = await getOrBuildCompressed(filePath, acceptHeader);

      res.setHeader('Content-Type', entry.contentType);
      res.setHeader('Content-Disposition', 'inline');
      res.setHeader(
        'Cross-Origin-Resource-Policy',
        isTrustedExternalSite ? 'cross-origin' : 'same-origin'
      );
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Robots-Tag', 'noimageindex, noarchive');
      res.setHeader('ETag', entry.etag);
      res.setHeader('Vary', 'Origin, Accept, X-Tassk-Media');
      res.setHeader(
        'Cache-Control',
        process.env.NODE_ENV === 'production'
          ? 'private, max-age=31536000, immutable'
          : 'private, max-age=60, must-revalidate'
      );
      res.setHeader('X-Image-Compression', 'lossless');
      res.setHeader('X-Original-Bytes', String(entry.originalSize));
      res.setHeader('X-Compressed-Bytes', String(entry.compressedSize));

      if (req.headers['if-none-match'] === entry.etag) {
        res.status(304).end();
        return;
      }

      if (req.method === 'HEAD') {
        res.setHeader('Content-Length', String(entry.buffer.length));
        res.status(200).end();
        return;
      }

      res.status(200).send(entry.buffer);
    } catch (err) {
      console.error('[lossless-images] Error serving image:', err);
      next();
    }
  };
}

async function listImagesRecursive(rootDir: string, currentDir = rootDir): Promise<string[]> {
  let entries;
  try {
    entries = await fs.readdir(currentDir, { withFileTypes: true });
  } catch {
    return [];
  }

  const results: string[] = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listImagesRecursive(rootDir, fullPath)));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_EXTENSIONS.includes(ext)) {
        const rel = path.relative(rootDir, fullPath).split(path.sep).join('/');
        results.push(`/images/${rel}`);
      }
    }
  }
  return results;
}

export function createImageManifestHandler(imagesRootDir: string) {
  return async (req: Request, res: Response) => {
    applyAllowedCorsHeaders(req, res);
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    const images = await listImagesRecursive(imagesRootDir);

    // Also include any root-level public/ image files matching 2-letter + number codes (e.g. public/HM01.png)
    const publicRoot = path.dirname(path.resolve(imagesRootDir));
    try {
      const rootEntries = await fs.readdir(publicRoot, { withFileTypes: true });
      for (const entry of rootEntries) {
        if (!entry.isFile()) continue;
        const parsed = path.parse(entry.name);
        if (
          /^(hm|ld|vr|pf)\d+$/i.test(parsed.name) &&
          SUPPORTED_EXTENSIONS.includes(parsed.ext.toLowerCase())
        ) {
          images.push(`/images/${entry.name}`);
        }
      }
    } catch {
      // Ignore
    }

    res.setHeader('Cache-Control', 'no-cache');
    res.json({ images: Array.from(new Set(images)) });
  };
}
