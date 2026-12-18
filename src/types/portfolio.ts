export type Language = 'es' | 'en';

export type ActiveLinkKind = 'goto' | 'mailto' | 'tel' | 'external';

export interface ActiveRegionLink {
  id: string;
  side: 'left' | 'right';
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  label: string;
  labelEn?: string;
  kind: ActiveLinkKind;
  targetSpreadId?: string;
  href?: string;
}

export interface BookSpread {
  id: string;
  isCover?: boolean;
  section: 'cover' | 'cv' | 'index' | 'works';
  chapterNumber?: string;
  title: string;
  titleEn?: string;
  subtitle?: string;
  subtitleEn?: string;
  pageLabelLeft: string;
  pageLabelRight: string;
  coverImage?: string;
  coverImageEn?: string;
  leftImage?: string;
  leftImageEn?: string;
  rightImage?: string;
  rightImageEn?: string;
  fullImage?: string;
  activeLinks?: ActiveRegionLink[];
}

export interface LightboxMedia {
  src: string;
  title: string;
  meta: string;
  spread?: BookSpread;
}
