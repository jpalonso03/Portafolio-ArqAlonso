import { Grid2X2, Maximize2, Minimize2 } from 'lucide-react';
import { UI_STRINGS } from '../data/uiStrings';
import { BookSpread, Language } from '../types/portfolio';

interface BottomBarProps {
  spreads: BookSpread[];
  currentIndex: number;
  isFullscreen: boolean;
  lang: Language;
  onSelectIndex: (idx: number) => void;
  onOpenOverview: () => void;
  onToggleFullscreen: () => void;
}

export function BottomBar({
  spreads,
  currentIndex,
  isFullscreen,
  lang,
  onSelectIndex,
  onOpenOverview,
  onToggleFullscreen,
}: BottomBarProps) {
  const current = spreads[currentIndex] || spreads[0];
  const t = UI_STRINGS[lang];
  const displayTitle =
    lang === 'en' && current.titleEn ? current.titleEn : current.title;

  const pageText = current.isCover
    ? t.cover
    : t.pagesRange(current.pageLabelLeft, current.pageLabelRight);

  return (
    <footer className="w-full border-t border-[#111111]/10 bg-[#F2F1ED]/95">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-2.5 md:px-10 text-[12px] text-[#595955]">
        {/* Left: Current spread title & page numbers */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-medium text-[#111111] truncate max-w-[200px] sm:max-w-xs">
            {current.chapterNumber
              ? `${current.chapterNumber} · ${displayTitle}`
              : displayTitle}
          </span>
          <span aria-hidden="true" className="text-[#8C8C86]">·</span>
          <span className="tabular-nums text-[#8C8C86] whitespace-nowrap shrink-0">
            {pageText}
          </span>
        </div>

        {/* Center: Clean spread progress ticks */}
        <div
          className="hidden sm:flex items-center gap-1"
          role="tablist"
          aria-label={t.quickPageSelectorAria}
        >
          {spreads.map((s, idx) => {
            const isActive = idx === currentIndex;
            const sTitle = lang === 'en' && s.titleEn ? s.titleEn : s.title;
            const pageMeta = s.isCover
              ? t.cover
              : `${s.pageLabelLeft}–${s.pageLabelRight}`;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${sTitle} (${s.isCover ? t.cover : s.pageLabelLeft})`}
                title={`${sTitle} · ${pageMeta}`}
                onClick={() => onSelectIndex(idx)}
                className={`h-1.5 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E2B] ${
                  isActive
                    ? 'w-6 bg-[#C83E2B]'
                    : 'w-2.5 bg-[#111111]/18 hover:bg-[#111111]/45'
                }`}
              />
            );
          })}
        </div>

        {/* Right: Overview & Fullscreen controls */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenOverview}
            className="inline-flex items-center gap-1.5 text-[#595955] transition-colors hover:text-[#111111] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Grid2X2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.overview}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? t.exitFullscreenAria : t.enterFullscreenAria}
            className="hidden md:inline-flex items-center gap-1.5 text-[#595955] transition-colors hover:text-[#111111] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isFullscreen ? t.exitFullscreen : t.fullscreen}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
