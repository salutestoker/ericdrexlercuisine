export type SectionTemplate = "sidebar" | "fullColor" | "bgImage";
export type PanelColorClass = `bg-${string}`;

export type NavKey = "menu" | "food" | "journey";

export interface NavItem {
  key: NavKey;
  label: string;
  targetId: string;
}

export interface CarouselSlide {
  id: string;
  src: string;
  alt: string;
}

export interface InfiniteCarouselBlock {
  ariaLabel?: string;
  imageDir?: string;
  slides?: CarouselSlide[];
  visibleCards?: number;
  autoPlay?: boolean;
  autoSpeed?: number;
  dragEnabled?: boolean;
}

export interface StorySection {
  id: string;
  template: SectionTemplate;
  panelColor?: PanelColorClass;
  useBlackText?: boolean;
  navAccent?: NavKey;
  eyebrow?: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
  carousel?: InfiniteCarouselBlock;
}
