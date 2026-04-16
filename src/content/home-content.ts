import type { NavItem, StorySection } from "@/types/scrollytelling";

export const navItems: NavItem[] = [
  { key: "menu", label: "Pop Up Menu", targetId: "popup-menu" },
  { key: "food", label: "Food", targetId: "signature-food" },
  { key: "journey", label: "My Journey", targetId: "chef-journey" },
];

export const storySections: StorySection[] = [
  {
    id: "hero-sidebar",
    template: "bgImage",
    panelColor: "bg-brand-red",
    // carousel: {
    //   ariaLabel: "Featured dishes carousel",
    //   imageDir: "main-slider",
    //   visibleCards: 8,
    //   autoPlay: true,
    //   autoSpeed: 34,
    //   dragEnabled: true,
    // },
  },
  {
    id: "popup-menu",
    template: "fullColor",
    panelColor: "bg-brand-yellow",
    useBlackText: true,
    navAccent: "menu",
    eyebrow: "Pop up menu",
    title: "Seasonal Menus Built For Story",
    description:
      "Every course is composed around color, memory, and place. The structure changes by city, season, and guest energy.",
    ctaLabel: "Preview The Menu",
  },
  {
    id: "signature-food",
    template: "sidebar",
    panelColor: "bg-brand-red",
    navAccent: "food",
    eyebrow: "Signature food",
    title: "A Red Frame Around Texture",
    description:
      "The sidebar layout spotlights ingredients while preserving room for bold typography and guided narrative pacing.",
    ctaLabel: "Explore Signature Dishes",
  },
  {
    id: "chef-journey",
    template: "fullColor",
    panelColor: "bg-brand-green",
    navAccent: "journey",
    eyebrow: "My journey",
    title: "From Open Flame To Final Plate",
    description:
      "Scroll into full-bleed visuals as the structural panel collapses, revealing process, travel, and kitchen rituals.",
    ctaLabel: "Read The Story",
  },
  {
    id: "book-now",
    template: "fullColor",
    panelColor: "bg-brand-red",
    eyebrow: "Book now",
    title: "Reserve A Private Culinary Session",
    description:
      "Collaborative menu planning, chef-forward storytelling, and premium execution designed for high-intent gatherings.",
    ctaLabel: "Start Booking",
  },
];
