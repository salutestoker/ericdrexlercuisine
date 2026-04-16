import type { SectionTemplate } from "@/types/scrollytelling";

export const HEADER_HEIGHT = 76;

export const panelWidths: Record<SectionTemplate, string> = {
  sidebar: "clamp(10rem, 40vw, 27rem)",
  fullColor: "100%",
  bgImage: "0%",
};

export const imageOpacityByTemplate: Record<SectionTemplate, number> = {
  sidebar: 0.95,
  fullColor: 0,
  bgImage: 1,
};

export const imageScaleByTemplate: Record<SectionTemplate, number> = {
  sidebar: 1.02,
  fullColor: 1.08,
  bgImage: 1,
};
