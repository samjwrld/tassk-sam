import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PortfolioItem } from '../types';
import ImageSlot from './ImageSlot';
import { getCachedProtectedImage } from '../utils/imagePreloader';

interface PortfolioCarouselProps {
  items: PortfolioItem[];
  intervalMs?: number;
}

const TRANSITION_MS = 650;

const getVisibleCount = () => {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth < 768) return 1;
  if (window.innerWidth < 1024) return 2;
  return 3;
};

const PortfolioCarousel: React.FC<PortfolioCarouselProps> = ({
  items,
  intervalMs = 2000,
}) => {
  const total = items.length;
  const [visibleCount, setVisibleCount] = useState<number>(getVisibleCount);
  const [trackIndex, setTrackIndex] = useState<number>(() => getVisibleCount());
  const [isTransitioning, setIsTransitioning] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [hoveredSlideIdx, setHoveredSlideIdx] = useState<number | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [ratioBySrc, setRatioBySrc] = useState<Record<string, number>>({});
  const isSnappingRef = useRef<boolean>(false);

  const extendedItems = useMemo(() => {
    if (total === 0) return [];
    const headClones = items.slice(0, visibleCount);
    const tailClones = items.slice(-visibleCount);
    return [...tailClones, ...items, ...headClones];
  }, [items, total, visibleCount]);

  // Adjust visible slides and spotlight viewport bounds cleanly on resize
  useEffect(() => {
    const handleResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      const nextCount = getVisibleCount();
      setVisibleCount((prevCount) => {
        if (prevCount === nextCount) return prevCount;
        setIsTransitioning(false);
        setTrackIndex((prevTrack) => {
          const currentReal = ((prevTrack - prevCount) % total + total) % total;
          return nextCount + currentReal;
        });
        return nextCount;
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [total]);

  // Re-enable smooth CSS transitions after an instant wrap snap
  useEffect(() => {
    if (isTransitioning) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setIsTransitioning(true);
        isSnappingRef.current = false;
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [isTransitioning]);

  // Seamless infinite wrap when reaching cloned boundaries
  useEffect(() => {
    if (total === 0) return;

    if (trackIndex >= visibleCount + total) {
      isSnappingRef.current = true;
      const timer = window.setTimeout(() => {
        setIsTransitioning(false);
        setTrackIndex(visibleCount + (trackIndex - (visibleCount + total)));
      }, TRANSITION_MS);
      return () => window.clearTimeout(timer);
    }

    if (trackIndex < visibleCount) {
      isSnappingRef.current = true;
      const timer = window.setTimeout(() => {
        setIsTransitioning(false);
        setTrackIndex(visibleCount + total - (visibleCount - trackIndex));
      }, TRANSITION_MS);
      return () => window.clearTimeout(timer);
    }
  }, [trackIndex, total, visibleCount]);

  const stepNext = useCallback(() => {
    if (isSnappingRef.current || total === 0) return;
    setHoveredSlideIdx(null);
    setIsTransitioning(true);
    setTrackIndex((prev) => prev + 1);
  }, [total]);

  const stepPrev = useCallback(() => {
    if (isSnappingRef.current || total === 0) return;
    setHoveredSlideIdx(null);
    setIsTransitioning(true);
    setTrackIndex((prev) => prev - 1);
  }, [total]);

  // Automated 2-second advance (pauses on hover or hidden tab)
  useEffect(() => {
    if (isHovered || total === 0) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !isSnappingRef.current) {
        setIsTransitioning(true);
        setTrackIndex((prev) => prev + 1);
      }
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isHovered, intervalMs, total]);

  const activeIndex = total > 0 ? ((trackIndex - visibleCount) % total + total) % total : 0;
  const progressPercent = total > 0 ? ((activeIndex + 1) / total) * 100 : 0;
  const selectedItem = hoveredSlideIdx !== null ? extendedItems[hoveredSlideIdx] ?? null : null;
  const hasActiveHover = selectedItem !== null;

  const handleSelectedDimensions = useCallback(
    (dims: { width: number; height: number }) => {
      if (!selectedItem?.image || dims.width < 1 || dims.height < 1) return;
      const ratio = dims.width / dims.height;
      setRatioBySrc((prev) =>
        prev[selectedItem.image] === ratio ? prev : { ...prev, [selectedItem.image]: ratio }
      );
    },
    [selectedItem?.image]
  );

  // Compute exact edge-to-edge spotlight dimensions matching the photo's natural aspect ratio (zero side bars, zero cropping)
  const spotlightSize = useMemo(() => {
    let ratio = 3 / 2;
    if (selectedItem?.image) {
      if (ratioBySrc[selectedItem.image]) {
        ratio = ratioBySrc[selectedItem.image];
      } else {
        const cached = getCachedProtectedImage(selectedItem.image);
        if (cached) {
          const w = 'naturalWidth' in cached ? cached.naturalWidth : cached.width;
          const h = 'naturalHeight' in cached ? cached.naturalHeight : cached.height;
          if (w > 0 && h > 0) ratio = w / h;
        }
      }
    }

    const isMobile = viewport.w < 768;
    const maxW = isMobile ? viewport.w * 0.88 : Math.min(viewport.w * 0.56, 860);
    const maxH = isMobile ? viewport.h * 0.42 : Math.min(viewport.h * 0.52, 520);

    let imgW = maxW;
    let imgH = imgW / ratio;
    if (imgH > maxH) {
      imgH = maxH;
      imgW = imgH * ratio;
    }

    const frameW = Math.max(imgW, Math.min(maxW, 340));
    return {
      frameW: Math.round(frameW),
      imgW: Math.round(imgW),
      imgH: Math.round(imgH),
    };
  }, [selectedItem?.image, ratioBySrc, viewport]);

  if (total === 0) return null;

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoveredSlideIdx(null);
      }}
    >
      {/* Interactive Carousel Stage */}
      <div
        className="relative py-16 -my-16"
        onMouseLeave={() => setHoveredSlideIdx(null)}
      >
        {/* Ambient Emerald-Green Silhouette / Chillout Glow Backdrop */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-x-12 -inset-y-10 rounded-xl transition-all duration-700 ease-out z-0 ${
            hasActiveHover ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(16, 185, 129, 0.34) 0%, rgba(6, 78, 59, 0.55) 45%, rgba(2, 44, 34, 0.0) 80%)',
            filter: 'blur(32px)',
          }}
        />

        {/* Carousel Track (shrinks into emerald-green silhouettes when any image is hovered) */}
        <div className="relative z-10 overflow-hidden -mx-3 py-4">
          <div
            className={`flex items-center ${isTransitioning ? 'transition-transform duration-[650ms] ease-in-out' : 'transition-none'}`}
            style={{
              transform: `translate3d(-${(trackIndex * 100) / visibleCount}%, 0, 0)`,
            }}
          >
            {extendedItems.map((item, idx) => {
              const isSelected = hoveredSlideIdx === idx;

              return (
                <div
                  key={`${item.id}-${idx}`}
                  data-cursor="view"
                  className="flex-shrink-0 px-3"
                  style={{ width: `${100 / visibleCount}%` }}
                  onMouseEnter={() => setHoveredSlideIdx(idx)}
                >
                  <div
                    className={`relative overflow-hidden w-full aspect-[3/2] rounded-sm cursor-pointer transition-all duration-500 ease-out ${
                      hasActiveHover
                        ? isSelected
                          ? 'scale-[0.86] opacity-25 border border-emerald-500/40 bg-emerald-950'
                          : 'scale-[0.82] opacity-40 border border-emerald-800/40 bg-emerald-950/90'
                        : 'scale-100 opacity-100 border border-emerald-800/60 hover:border-gold-500/60 bg-emerald-950/60 shadow-[0_12px_35px_-12px_rgba(0,0,0,0.65)]'
                    }`}
                  >
                    <ImageSlot
                      src={item.image}
                      alt={item.title}
                      placeholderLabel={`PF${String(item.id).padStart(2, '0')}`}
                      className={`w-full h-full object-cover transition-all duration-700 ease-out ${
                        hasActiveHover ? 'brightness-50 blur-[1.5px]' : 'brightness-95'
                      }`}
                    />

                    {/* Subtle Bottom Title Hint on Scrolling Cards */}
                    <div
                      className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-950/85 via-emerald-950/35 to-transparent px-4 py-3 transition-opacity duration-300 pointer-events-none ${
                        hasActiveHover ? 'opacity-0' : 'opacity-100'
                      }`}
                    >
                      <span className="text-[10px] uppercase tracking-[0.28em] text-gold-400/90 font-semibold block">
                        Event {String(item.id).padStart(2, '0')}
                      </span>
                      <p className="text-sm font-serif font-semibold text-white truncate">
                        {item.title}
                      </p>
                    </div>

                    {/* Emerald-Green Silhouette Veil Over Background Cards */}
                    <div
                      className={`absolute inset-0 bg-emerald-950/70 mix-blend-multiply transition-opacity duration-500 pointer-events-none ${
                        hasActiveHover ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <div
                      className={`absolute inset-0 bg-gradient-to-t from-emerald-900/55 via-emerald-950/35 to-emerald-950/45 transition-opacity duration-500 pointer-events-none ${
                        hasActiveHover ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Enlarged Selected Image Spotlight — Hugs Exact Photo Aspect Ratio Edge-to-Edge */}
        <div
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40 transition-all duration-500 ease-out ${
            hasActiveHover
              ? 'opacity-100 scale-100'
              : 'opacity-0 scale-95'
          }`}
        >
          {selectedItem && (
            <div
              style={{ width: `${spotlightSize.frameW}px` }}
              className="relative flex flex-col overflow-hidden rounded-sm border border-gold-400/90 bg-[#011c16] shadow-[0_30px_90px_-12px_rgba(16,185,129,0.55),0_0_45px_rgba(197,160,89,0.3)]"
            >
              {/* Exact Edge-to-Edge Uncropped Photo Stage */}
              <div
                style={{ width: `${spotlightSize.frameW}px`, height: `${spotlightSize.imgH}px` }}
                className="relative bg-[#011c16] flex items-center justify-center"
              >
                <ImageSlot
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  placeholderLabel={`PF${String(selectedItem.id).padStart(2, '0')}`}
                  fit="contain"
                  onMediaDimensions={handleSelectedDimensions}
                  className="w-full h-full"
                />
              </div>

              {/* Clean Caption Bar Below the Image */}
              <div className="bg-emerald-950/95 border-t border-gold-500/25 px-5 py-3.5 md:px-6 md:py-4 flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-4 flex-wrap">
                  <h3 className="text-lg md:text-2xl font-serif font-bold text-white leading-tight">
                    {selectedItem.title}
                  </h3>
                  <span className="text-[10px] uppercase tracking-[0.35em] text-gold-400 font-bold">
                    Event {String(selectedItem.id).padStart(2, '0')}
                  </span>
                </div>
                <p className="text-stone-300 text-xs md:text-sm font-light leading-relaxed">
                  {selectedItem.description}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controls & Progress */}
      <div className="relative z-10 mt-14 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 flex-1 max-w-md">
          <span className="text-xs font-mono tracking-widest text-gold-400 font-bold tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')}
          </span>
          <div className="h-px flex-1 bg-emerald-900 relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-gold-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs font-mono tracking-widest text-stone-500 tabular-nums">
            {String(total).padStart(2, '0')}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={stepPrev}
            aria-label="Previous slide"
            className="w-11 h-11 border border-emerald-800 flex items-center justify-center text-stone-300 hover:border-gold-500 hover:text-gold-400 hover:bg-emerald-900/40 transition-all duration-300"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={stepNext}
            aria-label="Next slide"
            className="w-11 h-11 border border-emerald-800 flex items-center justify-center text-stone-300 hover:border-gold-500 hover:text-gold-400 hover:bg-emerald-900/40 transition-all duration-300"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PortfolioCarousel;
