import { Language } from '../types/portfolio';

export const UI_STRINGS: Record<
  Language,
  {
    pageTitle: string;
    navLabel: string;
    cover: string;
    cv: string;
    index: string;
    projects: string;
    downloadPdf: string;
    downloadingPdf: string;
    retryPdf: string;
    openPortfolio: string;
    zoom: string;
    zoomCoverAria: string;
    zoomSpreadAria: (title: string) => string;
    viewProjectBadge: string;
    pageShort: string;
    pagesRange: (left: string, right: string) => string;
    quickPageSelectorAria: string;
    overview: string;
    fullscreen: string;
    exitFullscreen: string;
    enterFullscreenAria: string;
    exitFullscreenAria: string;
    prevPageAria: string;
    nextPageAria: string;
    turnPrevAria: string;
    turnNextAria: string;
    projectsDialogAria: string;
    backToProjectsAria: string;
    projectsSummary: (count: number) => string;
    projectDetailSummary: (subtitle: string | undefined, sheetsCount: number, pageRange: string) => string;
    openInBook: string;
    closeProjectsAria: string;
    viewSheets: string;
    sheetLabel: (num: number, title: string) => string;
    zoomOutAria: string;
    zoomInAria: string;
    resetZoomAria: string;
    closeViewerAria: string;
    languageToggleAria: string;
  }
> = {
  es: {
    pageTitle: 'Juan Pablo Alonso — Portafolio de Arquitectura',
    navLabel: 'Navegación del portafolio',
    cover: 'Portada',
    cv: 'Curriculum Vitae',
    index: 'Índice',
    projects: 'Proyectos',
    downloadPdf: 'Descargar PDF',
    downloadingPdf: 'Descargando...',
    retryPdf: 'Reintentar PDF',
    openPortfolio: 'Abrir portafolio',
    zoom: 'Ampliar',
    zoomCoverAria: 'Ampliar portada',
    zoomSpreadAria: (title) => `Ampliar ${title}`,
    viewProjectBadge: 'Ver proyecto →',
    pageShort: 'Pág.',
    pagesRange: (left, right) => `Págs. ${left}–${right} / 30`,
    quickPageSelectorAria: 'Selector rápido de páginas',
    overview: 'Vista general',
    fullscreen: 'Lectura',
    exitFullscreen: 'Salir',
    enterFullscreenAria: 'Pantalla completa',
    exitFullscreenAria: 'Salir de pantalla completa',
    prevPageAria: 'Página anterior',
    nextPageAria: 'Página siguiente',
    turnPrevAria: 'Pasar a página anterior',
    turnNextAria: 'Pasar a página siguiente',
    projectsDialogAria: 'Proyectos del portafolio',
    backToProjectsAria: 'Volver a proyectos',
    projectsSummary: (count) => `${count} proyectos · Seleccioná una obra para ver sus láminas`,
    projectDetailSummary: (subtitle, sheetsCount, pageRange) =>
      `${subtitle ? `${subtitle} · ` : ''}${sheetsCount} láminas · Págs. ${pageRange}`,
    openInBook: 'Abrir en libro',
    closeProjectsAria: 'Cerrar proyectos',
    viewSheets: 'Ver láminas',
    sheetLabel: (num, title) => `Lámina ${num} · ${title}`,
    zoomOutAria: 'Alejar',
    zoomInAria: 'Acercar',
    resetZoomAria: 'Restablecer zoom',
    closeViewerAria: 'Cerrar visor',
    languageToggleAria: 'Cambiar idioma a inglés',
  },
  en: {
    pageTitle: 'Juan Pablo Alonso — Architecture Portfolio',
    navLabel: 'Portfolio navigation',
    cover: 'Cover',
    cv: 'Curriculum Vitae',
    index: 'Index',
    projects: 'Projects',
    downloadPdf: 'Download PDF',
    downloadingPdf: 'Downloading...',
    retryPdf: 'Retry PDF',
    openPortfolio: 'Open portfolio',
    zoom: 'Zoom',
    zoomCoverAria: 'Zoom cover',
    zoomSpreadAria: (title) => `Zoom ${title}`,
    viewProjectBadge: 'View project →',
    pageShort: 'Page',
    pagesRange: (left, right) => `Pages ${left}–${right} / 30`,
    quickPageSelectorAria: 'Quick page selector',
    overview: 'Overview',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit',
    enterFullscreenAria: 'Enter fullscreen',
    exitFullscreenAria: 'Exit fullscreen',
    prevPageAria: 'Previous page',
    nextPageAria: 'Next page',
    turnPrevAria: 'Turn to previous page',
    turnNextAria: 'Turn to next page',
    projectsDialogAria: 'Portfolio projects',
    backToProjectsAria: 'Back to projects',
    projectsSummary: (count) => `${count} projects · Select a project to view its sheets`,
    projectDetailSummary: (subtitle, sheetsCount, pageRange) =>
      `${subtitle ? `${subtitle} · ` : ''}${sheetsCount} sheets · Pages ${pageRange}`,
    openInBook: 'Open in book',
    closeProjectsAria: 'Close projects',
    viewSheets: 'View sheets',
    sheetLabel: (num, title) => `Sheet ${num} · ${title}`,
    zoomOutAria: 'Zoom out',
    zoomInAria: 'Zoom in',
    resetZoomAria: 'Reset zoom',
    closeViewerAria: 'Close viewer',
    languageToggleAria: 'Switch language to Spanish',
  },
};
