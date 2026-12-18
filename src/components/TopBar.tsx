import { useState } from 'react';
import { Download } from 'lucide-react';
import { PORTFOLIO_PDF_URL, PORTFOLIO_PDF_EN_URL } from '../data/defaultPortfolio';
import { UI_STRINGS } from '../data/uiStrings';
import { Language } from '../types/portfolio';

interface TopBarProps {
  activeSection: 'cover' | 'cv' | 'index' | 'works';
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onGoToCover: () => void;
  onGoToCv: () => void;
  onGoToIndex: () => void;
  onOpenOverview: () => void;
}

export function TopBar({
  activeSection,
  lang,
  onChangeLang,
  onGoToCover,
  onGoToCv,
  onGoToIndex,
  onOpenOverview,
}: TopBarProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const t = UI_STRINGS[lang];

  const handleDownloadPdf = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    setDownloadError(false);

    const pdfUrl = lang === 'en' ? PORTFOLIO_PDF_EN_URL : PORTFOLIO_PDF_URL;
    const downloadName =
      lang === 'en' ? 'PORTFOLIO-ALONSO-EN.pdf' : 'PORTAFOLIO-ALONSO.pdf';

    try {
      const response = await fetch(pdfUrl, {
        credentials: 'same-origin',
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const buffer = await response.arrayBuffer();
      const header = new Uint8Array(buffer.slice(0, 4));
      const isPdf =
        header[0] === 0x25 &&
        header[1] === 0x50 &&
        header[2] === 0x44 &&
        header[3] === 0x46;

      if (!isPdf) {
        throw new Error('Invalid PDF payload');
      }

      const blob = new Blob([buffer], { type: 'application/octet-stream' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = downloadName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 60_000);
    } catch {
      setDownloadError(true);
      window.setTimeout(() => setDownloadError(false), 4000);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <header className="w-full border-b border-[#111111]/10 bg-[#F2F1ED]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 sm:gap-4 md:gap-8 px-3.5 py-3 sm:px-5 sm:py-3.5 md:px-10">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={onGoToCover}
          className="text-left text-[15px] font-semibold tracking-tight text-[#111111] transition-colors hover:text-[#C83E2B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C83E2B] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Juan Pablo Alonso
        </button>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label={t.navLabel}
          className="hidden md:flex items-center gap-7 text-[13px] font-normal text-[#595955]"
        >
          <button
            type="button"
            onClick={onGoToCover}
            className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C83E2B] ${
              activeSection === 'cover'
                ? 'text-[#111111] font-medium after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:bg-[#C83E2B]'
                : 'hover:text-[#111111]'
            }`}
          >
            {t.cover}
          </button>
          <button
            type="button"
            onClick={onGoToCv}
            className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C83E2B] ${
              activeSection === 'cv'
                ? 'text-[#111111] font-medium after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:bg-[#C83E2B]'
                : 'hover:text-[#111111]'
            }`}
          >
            {t.cv}
          </button>
          <button
            type="button"
            onClick={onGoToIndex}
            className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C83E2B] ${
              activeSection === 'index'
                ? 'text-[#111111] font-medium after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:bg-[#C83E2B]'
                : 'hover:text-[#111111]'
            }`}
          >
            {t.index}
          </button>
          <button
            type="button"
            onClick={onOpenOverview}
            className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C83E2B] ${
              activeSection === 'works'
                ? 'text-[#111111] font-medium after:absolute after:inset-x-0 after:bottom-0 after:h-[2.5px] after:bg-[#C83E2B]'
                : 'hover:text-[#111111]'
            }`}
          >
            {t.projects}
          </button>
        </nav>

        {/* Zone 3: Language Switcher + LinkedIn + Behance + Download PDF */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label={t.languageToggleAria}
            className="inline-flex border border-[#111111]/18 bg-white/80 shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeLang('es')}
              aria-pressed={lang === 'es'}
              className={`px-2 sm:px-2.5 py-2 text-[11px] font-semibold tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'es'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#595955] hover:text-[#111111] hover:bg-white'
              }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-2 sm:px-2.5 py-2 text-[11px] font-semibold tracking-wider border-l border-[#111111]/15 transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#595955] hover:text-[#111111] hover:bg-white'
              }`}
            >
              EN
            </button>
          </div>

          <a
            href="https://www.linkedin.com/in/alonso-juan-pablo"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn de Juan Pablo Alonso"
            className="inline-flex items-center gap-1.5 border border-[#111111]/18 bg-white/80 px-2.5 sm:px-3 py-2 text-[12px] font-medium tracking-tight text-[#111111] transition-colors hover:border-[#111111] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E2B] whitespace-nowrap shrink-0"
          >
            <svg
              className="h-3.5 w-3.5 shrink-0"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
            <span className="hidden lg:inline">LinkedIn</span>
          </a>

          <a
            href="https://www.behance.net/juanpabloalonso4/projects"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Behance de Juan Pablo Alonso"
            className="inline-flex items-center gap-1.5 border border-[#111111]/18 bg-white/80 px-2.5 sm:px-3 py-2 text-[12px] font-medium tracking-tight text-[#111111] transition-colors hover:border-[#111111] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E2B] whitespace-nowrap shrink-0"
          >
            <svg
              className="h-3.5 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M22 7h-7v-2h7v2zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029h3.168zm-7.686-4h4.965c-.105-1.547-1.136-2.219-2.477-2.219-1.466 0-2.277.768-2.488 2.219zm-9.574 6.988H0V5.021h6.953c5.476.081 5.58 5.444 2.72 6.906 3.461 1.26 3.577 8.061-3.207 8.061zM3 11h3.584c2.508 0 2.906-3-.312-3H3v3zm3.391 3H3v3.016h3.341c3.055 0 2.868-3.016.05-3.016z" />
            </svg>
            <span className="hidden lg:inline">Behance</span>
          </a>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isDownloading}
            aria-busy={isDownloading}
            className="inline-flex items-center gap-1.5 sm:gap-2 border border-[#111111] bg-[#111111] px-3 sm:px-4 py-2 text-[12px] font-medium tracking-tight text-white transition-colors hover:bg-[#C83E2B] hover:border-[#C83E2B] disabled:opacity-70 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C83E2B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {downloadError
                ? t.retryPdf
                : isDownloading
                  ? t.downloadingPdf
                  : t.downloadPdf}
            </span>
            <span className="sm:hidden">
              {isDownloading ? '...' : 'PDF'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
