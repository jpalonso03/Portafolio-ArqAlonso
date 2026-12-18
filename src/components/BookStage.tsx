import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { UI_STRINGS } from '../data/uiStrings';
import { BookSpread, Language, LightboxMedia } from '../types/portfolio';
import { isSpreadReady, preloadSpread } from '../utils/imagePreloader';
import { ResponsivePicture } from './ResponsivePicture';
import { SpreadHalf } from './SpreadRenderer';

interface BookStageProps {
  spreads: BookSpread[];
  currentIndex: number;
  lang: Language;
  onNavigateIndex: (nextIdx: number) => void;
  onGoToSpread: (spreadId: string) => void;
  onOpenLightbox: (media: LightboxMedia) => void;
}

interface TurnAnimationState {
  fromIndex: number;
  toIndex: number;
  direction: 'next' | 'prev';
}

export function BookStage({
  spreads,
  currentIndex,
  lang,
  onNavigateIndex,
  onGoToSpread,
  onOpenLightbox,
}: BookStageProps) {
  const [displayedIndex, setDisplayedIndex] = useState(currentIndex);
  const [turnState, setTurnState] = useState<TurnAnimationState | null>(null);
  const [mobileSide, setMobileSide] = useState<'left' | 'right'>('left');
  const [isMobile, setIsMobile] = useState(false);

  const pointerStartX = useRef<number | null>(null);
  const turnTimerRef = useRef<number | null>(null);
  const t = UI_STRINGS[lang];

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (currentIndex === displayedIndex) return;

    let cancelled = false;
    const targetSpread = spreads[currentIndex];

    const startTransition = () => {
      if (cancelled) return;

      if (displayedIndex === 0 || currentIndex === 0 || isMobile) {
        if (turnTimerRef.current) {
          window.clearTimeout(turnTimerRef.current);
        }
        setTurnState(null);
        setDisplayedIndex(currentIndex);
        setMobileSide('left');
        return;
      }

      const direction: 'next' | 'prev' = currentIndex > displayedIndex ? 'next' : 'prev';
      if (turnTimerRef.current) {
        window.clearTimeout(turnTimerRef.current);
      }

      setTurnState({
        fromIndex: displayedIndex,
        toIndex: currentIndex,
        direction,
      });

      turnTimerRef.current = window.setTimeout(() => {
        setDisplayedIndex(currentIndex);
        setTurnState(null);
      }, 540);
    };

    if (isSpreadReady(targetSpread, lang)) {
      startTransition();
    } else {
      const cap = new Promise<void>((resolve) => window.setTimeout(resolve, 280));
      Promise.race([preloadSpread(targetSpread, lang), cap]).then(startTransition);
    }

    return () => {
      cancelled = true;
      if (turnTimerRef.current) {
        window.clearTimeout(turnTimerRef.current);
      }
    };
  }, [currentIndex, displayedIndex, isMobile, lang, spreads]);

  const activeSpread = spreads[displayedIndex] || spreads[0];
  const fromSpread = turnState ? spreads[turnState.fromIndex] : activeSpread;
  const toSpread = turnState ? spreads[turnState.toIndex] : activeSpread;

  const isCoverView = activeSpread.isCover && !turnState;

  const canGoPrev = isMobile
    ? currentIndex > 0 || (currentIndex > 0 && mobileSide === 'right')
    : currentIndex > 0;
  const canGoNext = isMobile
    ? currentIndex < spreads.length - 1 || (!activeSpread.isCover && mobileSide === 'left')
    : currentIndex < spreads.length - 1;

  const handlePrev = () => {
    if (isMobile) {
      if (!activeSpread.isCover && mobileSide === 'right') {
        setMobileSide('left');
      } else if (currentIndex > 0) {
        onNavigateIndex(currentIndex - 1);
        setMobileSide(currentIndex - 1 === 0 ? 'left' : 'right');
      }
      return;
    }
    if (currentIndex > 0) {
      onNavigateIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (isMobile) {
      if (!activeSpread.isCover && mobileSide === 'left') {
        setMobileSide('right');
      } else if (currentIndex < spreads.length - 1) {
        onNavigateIndex(currentIndex + 1);
        setMobileSide('left');
      }
      return;
    }
    if (currentIndex < spreads.length - 1) {
      onNavigateIndex(currentIndex + 1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (pointerStartX.current === null) return;
    const deltaX = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(deltaX) > 65) {
      if (deltaX < 0 && canGoNext) {
        handleNext();
      } else if (deltaX > 0 && canGoPrev) {
        handlePrev();
      }
    }
  };

  // Closed Cover View (Page 1 of PDF)
  if (isCoverView) {
    const coverTitle =
      lang === 'en' && activeSpread.titleEn
        ? activeSpread.titleEn
        : activeSpread.title;
    const coverSub =
      lang === 'en' && activeSpread.subtitleEn
        ? activeSpread.subtitleEn
        : activeSpread.subtitle;
    const coverSrc =
      lang === 'en' && activeSpread.coverImageEn
        ? activeSpread.coverImageEn
        : activeSpread.coverImage;

    return (
      <div
        className="relative flex w-full flex-1 flex-col items-center justify-center gap-6 px-4 py-6 md:px-10 select-none"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key="book-cover"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="group relative w-[min(100%,760px,calc((100dvh-240px)*1518/1068))] aspect-[1518/1068]"
          >
            {/* Subtle physical book thickness edge on right/bottom */}
            <div
              className="absolute inset-0 translate-x-1.5 translate-y-1.5 bg-[#E2DFD7] border border-[#111111]/12"
              aria-hidden="true"
            />
            <div
              className="relative h-full w-full bg-white border border-[#111111]/15 shadow-[0_28px_70px_-18px_rgba(17,17,17,0.28)] overflow-hidden cursor-pointer"
              onClick={handleNext}
            >
              {coverSrc && (
                <ResponsivePicture
                  src={coverSrc}
                  alt={coverTitle}
                  variant="cover"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-fill"
                />
              )}

              {/* Subtle binding groove along left edge */}
              <div
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-4 bg-gradient-to-r from-black/10 via-white/15 to-transparent"
                aria-hidden="true"
              />

              {/* Zoom cover button (always subtly visible on touch devices) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (coverSrc) {
                    onOpenLightbox({
                      src: coverSrc,
                      title: coverTitle,
                      meta: coverSub || '',
                      spread: activeSpread,
                    });
                  }
                }}
                aria-label={t.zoomCoverAria}
                className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 bg-white/92 px-2.5 py-1.5 text-[11px] font-medium text-[#111111] opacity-0 [@media(hover:none)]:opacity-90 shadow-sm transition-opacity duration-200 hover:bg-[#111111] hover:text-white group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
              >
                <Expand className="h-3 w-3" aria-hidden="true" />
                <span>{t.zoom}</span>
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Open book CTA placed below the cover so the drawing stays completely visible */}
        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-2 border border-[#111111] bg-white px-5 py-2.5 text-[12px] font-medium text-[#111111] shadow-sm transition-colors hover:bg-[#111111] hover:text-white cursor-pointer"
        >
          <span>{t.openPortfolio}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  // Mobile single-page crisp reader
  if (isMobile) {
    return (
      <div
        className="relative flex w-full flex-1 flex-col items-center justify-center px-3 py-4"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <motion.div
          key={`${activeSpread.id}-${mobileSide}`}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-[min(100%,540px,calc((100dvh-210px)*1542/1102))] aspect-[1542/1102] bg-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.2)] border border-[#111111]/12 overflow-hidden"
        >
          <SpreadHalf
            spread={activeSpread}
            side={mobileSide}
            lang={lang}
            onGoToSpread={onGoToSpread}
            onOpenLightbox={onOpenLightbox}
          />
        </motion.div>

        <div className="mt-4 flex items-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            disabled={!canGoPrev}
            aria-label={t.prevPageAria}
            className="flex h-11 w-11 items-center justify-center border border-[#111111]/15 bg-white text-[#111111] disabled:opacity-30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="text-[12px] text-[#595955] tabular-nums">
            {t.pageShort}{' '}
            {mobileSide === 'left' ? activeSpread.pageLabelLeft : activeSpread.pageLabelRight}
          </span>
          <button
            type="button"
            onClick={handleNext}
            disabled={!canGoNext}
            aria-label={t.nextPageAria}
            className="flex h-11 w-11 items-center justify-center border border-[#111111]/15 bg-white text-[#111111] disabled:opacity-30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  }

  // Desktop 3D Horizontal Book Spread Stage
  const leftUnderSpread = turnState
    ? turnState.direction === 'next'
      ? fromSpread
      : toSpread
    : activeSpread;

  const rightUnderSpread = turnState
    ? turnState.direction === 'next'
      ? toSpread
      : fromSpread
    : activeSpread;

  return (
    <div
      className="relative flex w-full flex-1 items-center justify-center px-4 py-4 md:px-10 select-none"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {/* Left navigation arrow (visible on tablets & desktops) */}
      <button
        type="button"
        onClick={handlePrev}
        disabled={!canGoPrev}
        aria-label={t.prevPageAria}
        className="hidden md:flex h-9 w-9 mr-2.5 lg:h-11 lg:w-11 lg:mr-4 items-center justify-center border border-[#111111]/12 bg-white/85 text-[#111111] transition-all hover:border-[#111111] hover:bg-white disabled:opacity-20 disabled:pointer-events-none cursor-pointer shrink-0"
      >
        <ChevronLeft className="h-4 w-4 lg:h-5 lg:w-5" />
      </button>

      {/* Book Hardcover & Paper Stack (aspect-locked across all viewport heights) */}
      <div className="book-perspective relative w-full min-w-0 max-w-[min(100%,1260px,calc((100dvh-175px)*3046/1102))] aspect-[3046/1102]">
        {/* Hardcover backing board */}
        <div
          className="absolute -inset-x-2 -inset-y-1.5 bg-[#E5E3DC] border border-[#111111]/15 shadow-[0_32px_70px_-20px_rgba(17,17,17,0.28)]"
          aria-hidden="true"
        />
        {/* Paper edge stack layers */}
        <div
          className="absolute -inset-x-1 -inset-y-0.5 bg-[#F5F4EF] border border-[#111111]/10"
          aria-hidden="true"
        />

        {/* Open Spread Container */}
        <div className="relative flex h-full w-full bg-white border border-[#111111]/15 overflow-hidden">
          {/* Left Page */}
          <div className="relative h-full w-1/2">
            <SpreadHalf
              spread={leftUnderSpread}
              side="left"
              lang={lang}
              onGoToSpread={onGoToSpread}
              onOpenLightbox={onOpenLightbox}
            />

            {canGoPrev && !turnState && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label={t.turnPrevAria}
                className="group/prev absolute bottom-0 left-0 z-20 h-14 w-14 cursor-pointer focus-visible:outline-none"
              >
                <span className="corner-peel-left absolute bottom-0 left-0 block h-0 w-0 transition-all duration-200 group-hover/prev:h-9 group-hover/prev:w-9 shadow-sm" />
              </button>
            )}
          </div>

          {/* Right Page */}
          <div className="relative h-full w-1/2">
            <SpreadHalf
              spread={rightUnderSpread}
              side="right"
              lang={lang}
              onGoToSpread={onGoToSpread}
              onOpenLightbox={onOpenLightbox}
            />

            {canGoNext && !turnState && (
              <button
                type="button"
                onClick={handleNext}
                aria-label={t.turnNextAria}
                className="group/next absolute bottom-0 right-0 z-20 h-14 w-14 cursor-pointer focus-visible:outline-none"
              >
                <span className="corner-peel-right absolute bottom-0 right-0 block h-4 w-4 transition-all duration-200 group-hover/next:h-9 group-hover/next:w-9 shadow-sm" />
              </button>
            )}
          </div>

          {/* Center Spine Crease */}
          <div
            className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-px -translate-x-1/2 bg-[#111111]/15"
            aria-hidden="true"
          />

          {/* 3D Turning Leaf Overlay */}
          {turnState && turnState.direction === 'next' && (
            <motion.div
              key={`turn-next-${turnState.fromIndex}-${turnState.toIndex}`}
              initial={{ rotateY: 0 }}
              animate={{ rotateY: -180 }}
              transition={{ duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center', willChange: 'transform' }}
              className="preserve-3d pointer-events-none absolute inset-y-0 left-1/2 z-40 w-1/2"
            >
              <div
                className="backface-hidden absolute inset-0 bg-white shadow-[-8px_0_24px_rgba(0,0,0,0.12)]"
                style={{ transform: 'translateZ(0)' }}
              >
                <SpreadHalf
                  spread={fromSpread}
                  side="right"
                  lang={lang}
                  onGoToSpread={onGoToSpread}
                  onOpenLightbox={onOpenLightbox}
                />
              </div>
              <div
                className="backface-hidden absolute inset-0 bg-white shadow-[8px_0_24px_rgba(0,0,0,0.12)]"
                style={{ transform: 'rotateY(180deg) translateZ(0)' }}
              >
                <SpreadHalf
                  spread={toSpread}
                  side="left"
                  lang={lang}
                  onGoToSpread={onGoToSpread}
                  onOpenLightbox={onOpenLightbox}
                />
              </div>
            </motion.div>
          )}

          {turnState && turnState.direction === 'prev' && (
            <motion.div
              key={`turn-prev-${turnState.fromIndex}-${turnState.toIndex}`}
              initial={{ rotateY: 0 }}
              animate={{ rotateY: 180 }}
              transition={{ duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'right center', willChange: 'transform' }}
              className="preserve-3d pointer-events-none absolute inset-y-0 left-0 z-40 w-1/2"
            >
              <div
                className="backface-hidden absolute inset-0 bg-white shadow-[8px_0_24px_rgba(0,0,0,0.12)]"
                style={{ transform: 'translateZ(0)' }}
              >
                <SpreadHalf
                  spread={fromSpread}
                  side="left"
                  lang={lang}
                  onGoToSpread={onGoToSpread}
                  onOpenLightbox={onOpenLightbox}
                />
              </div>
              <div
                className="backface-hidden absolute inset-0 bg-white shadow-[-8px_0_24px_rgba(0,0,0,0.12)]"
                style={{ transform: 'rotateY(-180deg) translateZ(0)' }}
              >
                <SpreadHalf
                  spread={toSpread}
                  side="right"
                  lang={lang}
                  onGoToSpread={onGoToSpread}
                  onOpenLightbox={onOpenLightbox}
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Right navigation arrow (visible on tablets & desktops) */}
      <button
        type="button"
        onClick={handleNext}
        disabled={!canGoNext}
        aria-label={t.nextPageAria}
        className="hidden md:flex h-9 w-9 ml-2.5 lg:h-11 lg:w-11 lg:ml-4 items-center justify-center border border-[#111111]/12 bg-white/85 text-[#111111] transition-all hover:border-[#111111] hover:bg-white disabled:opacity-20 disabled:pointer-events-none cursor-pointer shrink-0"
      >
        <ChevronRight className="h-4 w-4 lg:h-5 lg:w-5" />
      </button>
    </div>
  );
}
