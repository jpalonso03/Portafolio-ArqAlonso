import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { UI_STRINGS } from '../data/uiStrings';
import { BookSpread, Language } from '../types/portfolio';
import { assetUrl } from '../utils/responsiveImage';
import { ResponsivePicture } from './ResponsivePicture';

interface OverviewModalProps {
  isOpen: boolean;
  spreads: BookSpread[];
  currentIndex: number;
  lang: Language;
  onSelectIndex: (idx: number) => void;
  onClose: () => void;
}

interface ProjectGroup {
  chapterNumber: string;
  title: string;
  subtitle: string;
  heroImage?: string;
  pageRange: string;
  firstSpreadIndex: number;
  items: Array<{ spread: BookSpread; index: number }>;
}

const PROJECT_HERO_PHOTOS: Record<string, string> = {
  '01': assetUrl('/assets/book/proj_01.jpg'),
  '02': assetUrl('/assets/book/proj_02.jpg'),
  '03': assetUrl('/assets/book/proj_03.jpg'),
  '04': assetUrl('/assets/book/proj_04.jpg'),
};

export function OverviewModal({
  isOpen,
  spreads,
  currentIndex,
  lang,
  onSelectIndex,
  onClose,
}: OverviewModalProps) {
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const t = UI_STRINGS[lang];

  const projects = useMemo<ProjectGroup[]>(() => {
    const map = new Map<string, ProjectGroup>();

    spreads.forEach((spread, index) => {
      if (spread.section !== 'works' || !spread.chapterNumber) return;
      const spreadTitle = lang === 'en' && spread.titleEn ? spread.titleEn : spread.title;
      const spreadSubtitle =
        lang === 'en' && spread.subtitleEn ? spread.subtitleEn : spread.subtitle || '';

      const existing = map.get(spread.chapterNumber);
      if (!existing) {
        map.set(spread.chapterNumber, {
          chapterNumber: spread.chapterNumber,
          title: spreadTitle,
          subtitle: spreadSubtitle,
          heroImage: PROJECT_HERO_PHOTOS[spread.chapterNumber] || spread.leftImage || spread.fullImage,
          pageRange: `${spread.pageLabelLeft}–${spread.pageLabelRight}`,
          firstSpreadIndex: index,
          items: [{ spread, index }],
        });
      } else {
        existing.items.push({ spread, index });
        const first = existing.items[0].spread;
        existing.pageRange = `${first.pageLabelLeft}–${spread.pageLabelRight}`;
      }
    });

    return Array.from(map.values());
  }, [spreads, lang]);

  useEffect(() => {
    if (isOpen) {
      setSelectedChapter(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeProject = selectedChapter
    ? projects.find((p) => p.chapterNumber === selectedChapter) || null
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/55 p-4 md:p-8 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.projectsDialogAria}
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-5xl flex-col bg-[#F2F1ED] border border-[#111111]/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#111111]/10 bg-white px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            {activeProject && (
              <button
                type="button"
                onClick={() => setSelectedChapter(null)}
                aria-label={t.backToProjectsAria}
                className="inline-flex items-center gap-1.5 border border-[#111111]/15 bg-[#F2F1ED] px-3 py-1.5 text-[12px] font-medium text-[#111111] transition-colors hover:border-[#111111] hover:bg-white cursor-pointer shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.projects}</span>
              </button>
            )}
            <div className="min-w-0">
              <h2 className="truncate text-[16px] font-semibold tracking-tight text-[#111111]">
                {activeProject
                  ? `${activeProject.chapterNumber} · ${activeProject.title}`
                  : t.projects}
              </h2>
              <p className="truncate text-[12px] text-[#595955] tabular-nums">
                {activeProject
                  ? t.projectDetailSummary(
                      activeProject.subtitle,
                      activeProject.items.length,
                      activeProject.pageRange
                    )
                  : t.projectsSummary(projects.length)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeProject && (
              <button
                type="button"
                onClick={() => {
                  onSelectIndex(activeProject.firstSpreadIndex);
                  onClose();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 border border-[#111111] bg-[#111111] px-3.5 py-2 text-[12px] font-medium text-white transition-colors hover:bg-[#C83E2B] hover:border-[#C83E2B] cursor-pointer"
              >
                <span>{t.openInBook}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeProjectsAria}
              className="flex h-10 w-10 items-center justify-center border border-[#111111]/15 text-[#111111] transition-colors hover:bg-[#111111] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Level 1: The 4 Projects */}
        {!activeProject && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 overflow-y-auto p-6">
            {projects.map((project) => {
              const containsCurrent = project.items.some((item) => item.index === currentIndex);
              return (
                <button
                  key={project.chapterNumber}
                  type="button"
                  onClick={() => setSelectedChapter(project.chapterNumber)}
                  className={`group flex flex-col bg-white text-left border transition-all duration-200 cursor-pointer ${
                    containsCurrent
                      ? 'border-[#C83E2B] ring-1 ring-[#C83E2B]'
                      : 'border-[#111111]/12 hover:border-[#111111] hover:shadow-[0_14px_28px_-12px_rgba(17,17,17,0.18)]'
                  }`}
                >
                  <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#FAF9F6] border-b border-[#111111]/8">
                    {project.heroImage && (
                      <ResponsivePicture
                        src={project.heroImage}
                        alt={`${project.chapterNumber} · ${project.title}`}
                        variant="thumb"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                    )}
                    <span className="absolute top-3 left-3 bg-white/92 px-2.5 py-1 text-[11px] font-semibold tracking-tight text-[#111111] shadow-xs tabular-nums">
                      {project.chapterNumber}
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[#111111] transition-colors group-hover:text-[#C83E2B]">
                        {project.title}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-[#595955]">
                        {project.subtitle}
                      </p>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span className="text-[11px] text-[#8C8C86] tabular-nums">
                        {lang === 'en' ? 'Pages' : 'Págs.'} {project.pageRange}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-medium text-[#111111] transition-transform duration-200 group-hover:translate-x-0.5">
                        {t.viewSheets} <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Level 2: Sheets / Pliegos of the Selected Project */}
        {activeProject && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 overflow-y-auto p-6">
            {activeProject.items.map(({ spread, index }, sheetIdx) => {
              const isCurrent = index === currentIndex;
              const spreadTitle = lang === 'en' && spread.titleEn ? spread.titleEn : spread.title;
              const spreadSubtitle =
                lang === 'en' && spread.subtitleEn ? spread.subtitleEn : spread.subtitle;
              const leftSrc =
                lang === 'en' && spread.leftImageEn ? spread.leftImageEn : spread.leftImage;
              const rightSrc =
                lang === 'en' && spread.rightImageEn ? spread.rightImageEn : spread.rightImage;

              return (
                <button
                  key={spread.id}
                  type="button"
                  onClick={() => {
                    onSelectIndex(index);
                    onClose();
                  }}
                  className={`group flex flex-col bg-white text-left border transition-all duration-200 cursor-pointer ${
                    isCurrent
                      ? 'border-[#C83E2B] ring-1 ring-[#C83E2B]'
                      : 'border-[#111111]/12 hover:border-[#111111] hover:shadow-[0_12px_24px_-10px_rgba(17,17,17,0.16)]'
                  }`}
                >
                  <div className="relative aspect-[3046/1102] w-full overflow-hidden bg-white border-b border-[#111111]/8">
                    {leftSrc && rightSrc ? (
                      <div className="flex h-full w-full items-center justify-center bg-white transition-transform duration-300 group-hover:scale-[1.02]">
                        <div className="relative h-full w-1/2 overflow-hidden">
                          <ResponsivePicture
                            src={leftSrc}
                            alt={`${spreadTitle} — ${t.pageShort} ${spread.pageLabelLeft}`}
                            variant="thumb"
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-fill"
                          />
                        </div>
                        <div className="relative h-full w-1/2 overflow-hidden">
                          <ResponsivePicture
                            src={rightSrc}
                            alt={`${spreadTitle} — ${t.pageShort} ${spread.pageLabelRight}`}
                            variant="thumb"
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-fill"
                          />
                        </div>
                      </div>
                    ) : (
                      (spread.fullImage || leftSrc) && (
                        <ResponsivePicture
                          src={(spread.fullImage || leftSrc)!}
                          alt={`${spreadTitle} — ${spread.pageLabelLeft}–${spread.pageLabelRight}`}
                          variant="thumb"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-contain bg-white transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      )
                    )}
                  </div>
                  <div className="flex items-baseline justify-between gap-2 p-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-[#111111] group-hover:text-[#C83E2B]">
                        {t.sheetLabel(sheetIdx + 1, spreadTitle)}
                      </p>
                      {spreadSubtitle && (
                        <p className="truncate text-[11px] text-[#8C8C86]">{spreadSubtitle}</p>
                      )}
                    </div>
                    <span className="text-[11px] text-[#8C8C86] tabular-nums shrink-0">
                      {spread.pageLabelLeft}–{spread.pageLabelRight}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
