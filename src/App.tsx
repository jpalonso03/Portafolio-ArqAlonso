/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { PORTFOLIO_SPREADS } from './data/defaultPortfolio';
import { UI_STRINGS } from './data/uiStrings';
import { Language, LightboxMedia } from './types/portfolio';
import { startBackgroundPreload, warmNeighbors } from './utils/imagePreloader';
import { TopBar } from './components/TopBar';
import { BookStage } from './components/BookStage';
import { BottomBar } from './components/BottomBar';
import { OverviewModal } from './components/OverviewModal';
import { LightboxModal } from './components/LightboxModal';

export default function App() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState<LightboxMedia | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('portfolio_lang');
      return saved === 'en' ? 'en' : 'es';
    } catch {
      return 'es';
    }
  });

  // Sync language preference, HTML lang attribute, and document title
  useEffect(() => {
    try {
      window.localStorage.setItem('portfolio_lang', lang);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = lang;
    document.title = UI_STRINGS[lang].pageTitle;
  }, [lang]);

  // Preload adjacent spreads immediately and warm remaining book images in idle background
  useEffect(() => {
    warmNeighbors(PORTFOLIO_SPREADS, currentIndex, lang);
  }, [currentIndex, lang]);

  useEffect(() => {
    startBackgroundPreload(PORTFOLIO_SPREADS, lang);
  }, [lang]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOverviewOpen || lightboxMedia) return;
      if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => Math.min(PORTFOLIO_SPREADS.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Home') {
        setCurrentIndex(0);
      } else if (e.key === 'End') {
        setCurrentIndex(PORTFOLIO_SPREADS.length - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOverviewOpen, lightboxMedia]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleGoToSpread = useCallback((spreadId: string) => {
    const idx = PORTFOLIO_SPREADS.findIndex((s) => s.id === spreadId);
    if (idx >= 0) {
      setCurrentIndex(idx);
    }
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const currentSpread = PORTFOLIO_SPREADS[currentIndex] || PORTFOLIO_SPREADS[0];

  return (
    <div className="font-helvetica flex min-h-screen min-h-dvh flex-col bg-[#F2F1ED] text-[#111111]">
      <TopBar
        activeSection={currentSpread.section}
        lang={lang}
        onChangeLang={setLang}
        onGoToCover={() => setCurrentIndex(0)}
        onGoToCv={() => handleGoToSpread('cv')}
        onGoToIndex={() => handleGoToSpread('indice')}
        onOpenOverview={() => setIsOverviewOpen(true)}
      />

      <main className="flex flex-1 flex-col">
        <BookStage
          spreads={PORTFOLIO_SPREADS}
          currentIndex={currentIndex}
          lang={lang}
          onNavigateIndex={setCurrentIndex}
          onGoToSpread={handleGoToSpread}
          onOpenLightbox={setLightboxMedia}
        />
      </main>

      <BottomBar
        spreads={PORTFOLIO_SPREADS}
        currentIndex={currentIndex}
        lang={lang}
        isFullscreen={isFullscreen}
        onSelectIndex={setCurrentIndex}
        onOpenOverview={() => setIsOverviewOpen(true)}
        onToggleFullscreen={handleToggleFullscreen}
      />

      <OverviewModal
        isOpen={isOverviewOpen}
        spreads={PORTFOLIO_SPREADS}
        currentIndex={currentIndex}
        lang={lang}
        onSelectIndex={setCurrentIndex}
        onClose={() => setIsOverviewOpen(false)}
      />

      <LightboxModal
        media={lightboxMedia}
        lang={lang}
        onClose={() => setLightboxMedia(null)}
      />
    </div>
  );
}
