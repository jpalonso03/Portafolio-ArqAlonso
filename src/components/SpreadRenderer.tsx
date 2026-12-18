import { useEffect, useState } from 'react';
import { Expand, RotateCw } from 'lucide-react';
import { UI_STRINGS } from '../data/uiStrings';
import {
  ActiveRegionLink,
  BookSpread,
  Language,
  LightboxMedia,
} from '../types/portfolio';
import { preloadImage } from '../utils/imagePreloader';
import { ResponsivePicture } from './ResponsivePicture';

interface SpreadHalfProps {
  spread: BookSpread;
  side: 'left' | 'right';
  lang: Language;
  onGoToSpread: (spreadId: string) => void;
  onOpenLightbox: (media: LightboxMedia) => void;
}

export function SpreadHalf({
  spread,
  side,
  lang,
  onGoToSpread,
  onOpenLightbox,
}: SpreadHalfProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const t = UI_STRINGS[lang];

  const imgSrc =
    side === 'left'
      ? lang === 'en' && spread.leftImageEn
        ? spread.leftImageEn
        : spread.leftImage
      : lang === 'en' && spread.rightImageEn
        ? spread.rightImageEn
        : spread.rightImage;
  const pageNum = side === 'left' ? spread.pageLabelLeft : spread.pageLabelRight;
  const activeLinks = (spread.activeLinks || []).filter((l) => l.side === side);
  const displayTitle =
    lang === 'en' && spread.titleEn ? spread.titleEn : spread.title;
  const displaySubtitle =
    lang === 'en' && spread.subtitleEn ? spread.subtitleEn : spread.subtitle;

  useEffect(() => {
    setImgFailed(false);
    setRetryKey(0);
  }, [imgSrc]);

  const openPageZoom = () => {
    const src = lang === 'en' ? imgSrc || spread.fullImage : spread.fullImage || imgSrc;
    if (!src) return;
    const rangeLabel = t.pagesRange(spread.pageLabelLeft, spread.pageLabelRight);
    onOpenLightbox({
      src,
      title: spread.chapterNumber
        ? `${spread.chapterNumber} · ${displayTitle}`
        : displayTitle,
      meta: `${displaySubtitle ? `${displaySubtitle} · ` : ''}${rangeLabel}`,
      spread,
    });
  };

  const renderActiveRegion = (link: ActiveRegionLink) => {
    const style = {
      left: `${link.leftPct}%`,
      top: `${link.topPct}%`,
      width: `${link.widthPct}%`,
      height: `${link.heightPct}%`,
    };
    const linkLabel = lang === 'en' && link.labelEn ? link.labelEn : link.label;

    const tooltip = (
      <span className="pointer-events-none absolute -top-7 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap bg-[#111111] px-2.5 py-1 text-[10.5px] font-medium text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover/link:opacity-100 group-focus-visible/link:opacity-100">
        {linkLabel}
      </span>
    );

    const renderZoomSlice = (scaleClass: string, shadowClass: string, badge?: string) =>
      imgSrc &&
      !imgFailed && (
        <div
          className={`relative h-full w-full overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${scaleClass} ${shadowClass}`}
        >
          <ResponsivePicture
            src={imgSrc}
            alt=""
            ariaHidden={true}
            variant="stage"
            decoding="async"
            loading="eager"
            retryKey={retryKey}
            className="pointer-events-none absolute max-w-none select-none object-fill"
            style={{
              width: `${(100 / link.widthPct) * 100}%`,
              height: `${(100 / link.heightPct) * 100}%`,
              left: `${-(link.leftPct / link.widthPct) * 100}%`,
              top: `${-(link.topPct / link.heightPct) * 100}%`,
            }}
          />
          {badge && (
            <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 bg-[#111111]/90 px-2.5 py-1 text-[10.5px] font-medium tracking-tight text-white opacity-0 translate-y-1 shadow-sm transition-all duration-300 ease-out group-hover/link:opacity-100 group-hover/link:translate-y-0 group-focus-visible/link:opacity-100 group-focus-visible/link:translate-y-0">
              {badge}
            </span>
          )}
        </div>
      );

    if (link.kind === 'goto' && link.targetSpreadId) {
      return (
        <button
          key={link.id}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onGoToSpread(link.targetSpreadId!);
          }}
          style={style}
          className="group/link absolute z-20 cursor-pointer hover:z-30 focus-visible:z-30 focus-visible:outline-none"
          aria-label={linkLabel}
        >
          {renderZoomSlice(
            'group-hover/link:scale-[1.035] group-focus-visible/link:scale-[1.035]',
            'group-hover/link:shadow-[0_18px_34px_-10px_rgba(17,17,17,0.32)] group-focus-visible/link:shadow-[0_18px_34px_-10px_rgba(17,17,17,0.32)]',
            t.viewProjectBadge
          )}
        </button>
      );
    }

    const isExternal = link.kind === 'external';
    return (
      <a
        key={link.id}
        href={link.href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        onClick={(e) => e.stopPropagation()}
        style={style}
        className="group/link absolute z-20 cursor-pointer hover:z-30 focus-visible:z-30 focus-visible:outline-none"
        aria-label={linkLabel}
      >
        {renderZoomSlice(
          'group-hover/link:scale-[1.06] group-focus-visible/link:scale-[1.06]',
          'group-hover/link:shadow-[0_8px_18px_-4px_rgba(17,17,17,0.22)] group-focus-visible/link:shadow-[0_8px_18px_-4px_rgba(17,17,17,0.22)]'
        )}
        {tooltip}
      </a>
    );
  };

  return (
    <div className="group/page relative h-full w-full overflow-hidden bg-white">
      {/* Realistic center spine gradient */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 ${
          side === 'left' ? 'book-spine-left' : 'book-spine-right'
        }`}
        aria-hidden="true"
      />

      {imgSrc && !imgFailed ? (
        <ResponsivePicture
          src={imgSrc}
          alt={`${displayTitle} — ${t.pageShort} ${pageNum}`}
          variant="stage"
          decoding="async"
          loading="eager"
          retryKey={retryKey}
          onFinalError={() => setImgFailed(true)}
          onDoubleClick={(e) => {
            e.stopPropagation();
            openPageZoom();
          }}
          className="h-full w-full object-fill select-none"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#FAF9F6] px-4 text-center text-xs text-[#595955]">
          <span>
            {displayTitle} · {t.pageShort} {pageNum}
          </span>
          {imgSrc && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setImgFailed(false);
                setRetryKey((k) => k + 1);
              }}
              className="inline-flex items-center gap-1 border border-[#111111]/20 bg-white px-2.5 py-1 text-[11px] font-medium text-[#111111] transition-colors hover:border-[#111111] cursor-pointer"
            >
              <RotateCw className="h-3 w-3" aria-hidden="true" />
              <span>{lang === 'en' ? 'Retry' : 'Reintentar'}</span>
            </button>
          )}
        </div>
      )}

      {/* Active link regions mapped directly onto CV & Index items */}
      {activeLinks.map(renderActiveRegion)}

      {/* Zoom control on hover (always subtly accessible on touch screens) */}
      <button
        type="button"
        onMouseEnter={() => {
          if (lang === 'en') {
            void preloadImage(spread.leftImageEn, 'zoom');
            void preloadImage(spread.rightImageEn, 'zoom');
          } else {
            void preloadImage(spread.fullImage, 'zoom');
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          openPageZoom();
        }}
        aria-label={t.zoomSpreadAria(displayTitle)}
        className={`absolute top-3 z-20 inline-flex items-center gap-1.5 bg-white/92 px-2.5 py-1.5 text-[11px] font-medium text-[#111111] opacity-0 [@media(hover:none)]:opacity-90 shadow-sm backdrop-blur-xs transition-all duration-200 hover:bg-[#111111] hover:text-white group-hover/page:opacity-100 focus-visible:opacity-100 cursor-pointer ${
          side === 'left' ? 'left-3' : 'right-3'
        }`}
      >
        <Expand className="h-3 w-3" aria-hidden="true" />
        <span>{t.zoom}</span>
      </button>
    </div>
  );
}

