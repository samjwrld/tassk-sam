import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, User } from 'lucide-react';
import {
  getCachedProtectedImage,
  loadProtectedImage,
  type ProtectedMediaSource,
} from '../utils/imagePreloader';

interface ImageSlotProps {
  src?: string;
  alt: string;
  className?: string;
  placeholderClassName?: string;
  placeholderLabel?: string;
  variant?: 'default' | 'avatar' | 'background';
  priority?: boolean;
  fit?: 'cover' | 'contain';
  onMediaDimensions?: (dims: { width: number; height: number }) => void;
}

function getSourceDimensions(source: ProtectedMediaSource): { width: number; height: number } {
  if ('naturalWidth' in source) {
    return { width: source.naturalWidth, height: source.naturalHeight };
  }
  return { width: source.width, height: source.height };
}

const ImageSlot: React.FC<ImageSlotProps> = ({
  src,
  alt,
  className = '',
  placeholderClassName = '',
  placeholderLabel,
  variant = 'default',
  fit = 'cover',
  onMediaDimensions,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [media, setMedia] = useState<ProtectedMediaSource | null>(() => getCachedProtectedImage(src));

  useEffect(() => {
    if (!src) {
      setMedia(null);
      return;
    }

    const cached = getCachedProtectedImage(src);
    if (cached) {
      setMedia(cached);
      return;
    }

    let cancelled = false;
    setMedia(null);
    loadProtectedImage(src).then((decoded) => {
      if (!cancelled) {
        setMedia(decoded);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    if (!media || !onMediaDimensions) return;
    const dims = getSourceDimensions(media);
    if (dims.width > 0 && dims.height > 0) {
      onMediaDimensions(dims);
    }
  }, [media, onMediaDimensions]);

  const drawMedia = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !media) return;

    const { width: imgW, height: imgH } = getSourceDimensions(media);
    if (imgW < 1 || imgH < 1) return;

    const rect = container.getBoundingClientRect();
    const cssW = container.clientWidth || Math.round(rect.width) || container.parentElement?.clientWidth || 0;
    const cssH = container.clientHeight || Math.round(rect.height) || container.parentElement?.clientHeight || 0;
    if (cssW < 1 || cssH < 1) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.max(1, Math.round(cssW * dpr));
    const targetH = Math.max(1, Math.round(cssH * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, targetW, targetH);

    const imgRatio = imgW / imgH;
    const canvasRatio = targetW / targetH;

    if (fit === 'contain') {
      // Draw the full image completely uncropped, centered within the frame
      let dw = targetW;
      let dh = targetH;
      let dx = 0;
      let dy = 0;

      if (imgRatio > canvasRatio) {
        dh = targetW / imgRatio;
        dy = (targetH - dh) / 2;
      } else {
        dw = targetH * imgRatio;
        dx = (targetW - dw) / 2;
      }

      ctx.drawImage(media, 0, 0, imgW, imgH, dx, dy, dw, dh);
    } else {
      // Exact CSS object-cover framing (slight upper bias when vertically cropping portraits to preserve faces/heads)
      let sx = 0;
      let sy = 0;
      let sw = imgW;
      let sh = imgH;

      if (imgRatio > canvasRatio) {
        sw = imgH * canvasRatio;
        sx = (imgW - sw) / 2;
      } else {
        sh = imgW / canvasRatio;
        sy = (imgH - sh) * 0.25;
      }

      ctx.drawImage(media, sx, sy, sw, sh, 0, 0, targetW, targetH);
    }
  }, [media, fit]);

  useEffect(() => {
    if (!media) return;

    drawMedia();
    const rafId = requestAnimationFrame(drawMedia);

    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', drawMedia);
      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', drawMedia);
      };
    }

    const observer = new ResizeObserver(() => {
      drawMedia();
    });
    observer.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [media, drawMedia]);

  const preventSave = (e: React.SyntheticEvent) => {
    e.preventDefault();
  };

  const showImage = Boolean(src && media);

  return (
    <div
      ref={containerRef}
      data-protected-media="true"
      onContextMenu={preventSave}
      onDragStart={preventSave}
      className="relative w-full h-full min-h-[inherit] select-none overflow-hidden"
    >
      {showImage && (
        <>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={alt}
            onContextMenu={preventSave}
            onDragStart={preventSave}
            className={`absolute inset-0 block w-full h-full select-none pointer-events-none ${className}`}
          />
          {/* Transparent shield preventing context menus, drag-save, and mobile long-press save */}
          <div
            aria-hidden="true"
            onContextMenu={preventSave}
            onDragStart={preventSave}
            className="absolute inset-0 z-[1] bg-transparent select-none"
          />
        </>
      )}

      {!showImage && variant !== 'background' && (
        <div
          aria-label={alt}
          className={`w-full h-full min-h-[inherit] flex flex-col items-center justify-center gap-2 bg-emerald-950/60 border border-emerald-800/30 select-none ${placeholderClassName}`}
        >
          {variant === 'avatar' ? (
            <>
              <User className="text-gold-500/45" size={32} strokeWidth={1.25} />
              {placeholderLabel && (
                <span className="font-mono text-xs font-bold uppercase tracking-[0.28em] text-gold-400/80">
                  {placeholderLabel}
                </span>
              )}
            </>
          ) : (
            <>
              <ImageIcon className="text-gold-500/35" size={30} strokeWidth={1.25} />
              {placeholderLabel && (
                <span className="font-mono text-xs md:text-sm font-bold uppercase tracking-[0.3em] text-gold-400/80 px-3 py-1 border border-gold-500/25 bg-emerald-950/60 rounded-sm">
                  {placeholderLabel}
                </span>
              )}
            </>
          )}
        </div>
      )}

      {!showImage && variant === 'background' && placeholderLabel && (
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-4 right-5 z-20 font-mono text-[11px] font-bold uppercase tracking-[0.3em] text-gold-400/45 border border-gold-500/20 bg-emerald-950/50 px-2.5 py-1 rounded-sm"
        >
          {placeholderLabel}
        </div>
      )}
    </div>
  );
};

export default ImageSlot;
