import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { UI_STRINGS } from '../data/uiStrings';
import { Language, LightboxMedia } from '../types/portfolio';
import { ResponsivePicture } from './ResponsivePicture';

interface LightboxModalProps {
  media: LightboxMedia | null;
  lang: Language;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;

export function LightboxModal({ media, lang, onClose }: LightboxModalProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const didDragRef = useRef(false);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  const t = UI_STRINGS[lang];

  const clampPan = useCallback((nextX: number, nextY: number, targetZoom: number) => {
    if (targetZoom <= 1) return { x: 0, y: 0 };
    const vp = viewportRef.current;
    const content = contentRef.current;
    if (!vp || !content) return { x: nextX, y: nextY };

    const maxX = Math.max(0, (content.offsetWidth * targetZoom - vp.clientWidth) / 2 + 40);
    const maxY = Math.max(0, (content.offsetHeight * targetZoom - vp.clientHeight) / 2 + 40);

    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  }, []);

  const applyZoom = useCallback(
    (nextZoom: number) => {
      const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(nextZoom.toFixed(2))));
      setZoom(clamped);
      if (clamped <= 1) {
        setPan({ x: 0, y: 0 });
      } else {
        setPan((prev) => clampPan(prev.x, prev.y, clamped));
      }
    },
    [clampPan]
  );

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
  }, [media]);

  useEffect(() => {
    if (!media) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') applyZoom(zoom + 0.5);
      if (e.key === '-') applyZoom(zoom - 0.5);
      if (e.key === '0') applyZoom(1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [media, onClose, zoom, applyZoom]);

  if (!media) return null;

  const displayTitle = media.spread
    ? lang === 'en' && media.spread.titleEn
      ? media.spread.titleEn
      : media.spread.title
    : media.title;

  const displayMeta = media.spread
    ? media.spread.isCover
      ? (lang === 'en' && media.spread.subtitleEn
          ? media.spread.subtitleEn
          : media.spread.subtitle) || ''
      : `${lang === 'en' ? 'Pages' : 'Págs.'} ${media.spread.pageLabelLeft}–${media.spread.pageLabelRight}`
    : media.meta;

  const getPointerDist = (p1: { x: number; y: number }, p2: { x: number; y: number }) =>
    Math.hypot(p2.x - p1.x, p2.y - p1.y);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    didDragRef.current = false;

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      pinchStartRef.current = {
        dist: Math.max(1, getPointerDist(pts[0], pts[1])),
        zoom,
      };
      setIsDragging(false);
      dragStartRef.current = null;
      return;
    }

    if (zoom <= 1) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = getPointerDist(pts[0], pts[1]);
      didDragRef.current = true;
      applyZoom(pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist));
      return;
    }

    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      didDragRef.current = true;
    }
    setPan(clampPan(dragStartRef.current.panX + dx, dragStartRef.current.panY + dy, zoom));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (isDragging) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      setIsDragging(false);
      dragStartRef.current = null;
    }
  };

  const handleContentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (zoom === 1) {
      applyZoom(1.8);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    applyZoom(zoom > 1 ? 1 : 2.2);
  };

  const handleWheel = (e: React.WheelEvent) => {
    const step = e.deltaY < 0 ? 0.35 : -0.35;
    applyZoom(zoom + step);
  };

  const useEnglishComposedSpread = Boolean(lang === 'en' && media.spread);
  const spread = media.spread;
  const isCoverSpread = Boolean(spread?.isCover);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#111111]/94 text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
      onClick={onClose}
    >
      {/* Top Lightbox Controls */}
      <div
        className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold tracking-tight text-white">
            {displayTitle}
          </h2>
          {displayMeta && (
            <p className="truncate text-[12px] text-white/65">{displayMeta}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center border border-white/20">
            <button
              type="button"
              onClick={() => applyZoom(zoom - 0.5)}
              disabled={zoom <= MIN_ZOOM}
              aria-label={t.zoomOutAria}
              className="flex h-10 w-10 items-center justify-center text-white transition-colors hover:bg-white hover:text-[#111111] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-[54px] px-2 text-center text-[12px] text-white tabular-nums border-x border-white/15">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => applyZoom(zoom + 0.5)}
              disabled={zoom >= MAX_ZOOM}
              aria-label={t.zoomInAria}
              className="flex h-10 w-10 items-center justify-center text-white transition-colors hover:bg-white hover:text-[#111111] disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {zoom > 1 && (
            <button
              type="button"
              onClick={() => applyZoom(1)}
              aria-label={t.resetZoomAria}
              className="hidden sm:inline-flex h-10 items-center gap-1.5 border border-white/20 px-3 text-[12px] text-white transition-colors hover:bg-white hover:text-[#111111] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>100%</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeViewerAria}
            className="flex h-10 w-10 items-center justify-center border border-white/20 text-white transition-colors hover:bg-white hover:text-[#111111] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Image Viewport */}
      <div
        ref={viewportRef}
        onWheel={handleWheel}
        className="relative flex-1 overflow-hidden flex items-center justify-center p-4 md:p-10"
        onClick={() => {
          if (!didDragRef.current) onClose();
          didDragRef.current = false;
        }}
      >
        <div
          ref={contentRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={handleContentClick}
          onDoubleClick={handleDoubleClick}
          style={{
            ...(useEnglishComposedSpread && spread
              ? isCoverSpread
                ? {
                    width: 'min(100%, calc((100dvh - 160px) * 1518 / 1068))',
                    aspectRatio: '1518 / 1068',
                  }
                : {
                    width:
                      spread.id === 'cv'
                        ? 'min(100%, calc((100dvh - 160px) * 2344 / 852))'
                        : 'min(100%, calc((100dvh - 160px) * 4883 / 1775))',
                    aspectRatio: spread.id === 'cv' ? '2344 / 852' : '4883 / 1775',
                  }
              : {}),
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: 'center center',
            touchAction: 'none',
          }}
          className={`relative inline-flex items-center justify-center ${
            useEnglishComposedSpread ? 'overflow-hidden bg-white' : 'max-h-full max-w-full'
          } ${
            isDragging
              ? 'transition-none cursor-grabbing'
              : 'transition-transform duration-200 ease-out ' +
                (zoom > 1 ? 'cursor-grab' : 'cursor-zoom-in')
          }`}
        >
          {useEnglishComposedSpread && spread ? (
            isCoverSpread ? (
              <div className="relative h-full w-full overflow-hidden">
                <ResponsivePicture
                  src={spread.coverImageEn || spread.coverImage || media.src}
                  alt={displayTitle}
                  variant="zoom"
                  sizes="100vw"
                  decoding="async"
                  className="pointer-events-none h-full w-full object-fill"
                />
              </div>
            ) : (
              <div className="relative flex h-full w-full overflow-hidden">
                <div className="relative h-full w-[49.40%] overflow-hidden">
                  <ResponsivePicture
                    src={spread.leftImageEn || spread.leftImage || media.src}
                    alt={`${displayTitle} — ${spread.pageLabelLeft}`}
                    variant="zoom"
                    sizes="55vw"
                    decoding="async"
                    className="pointer-events-none h-full w-full object-fill"
                  />
                </div>
                <div className="relative h-full w-[50.60%] overflow-hidden">
                  <ResponsivePicture
                    src={spread.rightImageEn || spread.rightImage || media.src}
                    alt={`${displayTitle} — ${spread.pageLabelRight}`}
                    variant="zoom"
                    sizes="55vw"
                    decoding="async"
                    className="pointer-events-none h-full w-full object-fill"
                  />
                </div>
                <div
                  className="pointer-events-none absolute inset-y-0 left-[49.40%] z-10 w-px -translate-x-1/2 bg-[#111111]/12"
                  aria-hidden="true"
                />
              </div>
            )
          ) : (
            <ResponsivePicture
              src={media.src}
              alt={displayTitle}
              variant="zoom"
              sizes="100vw"
              decoding="async"
              className="pointer-events-none max-h-[calc(100dvh-160px)] max-w-full object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );
}
