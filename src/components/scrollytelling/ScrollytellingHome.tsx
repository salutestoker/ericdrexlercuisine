"use client";

import {
  motion,
  type Transition,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { useMemo, useRef, useState } from "react";

import { cn } from "@/lib/cn";
import type {
  PanelColorClass,
  StorySection as StorySectionType,
} from "@/types/scrollytelling";

import { FixedHeader } from "./FixedHeader";
import {
  HEADER_HEIGHT,
  imageScaleByTemplate,
  panelWidths,
} from "./layout-tokens";
import { StorySection } from "./StorySection";

const DEFAULT_PANEL_COLOR_CLASS: PanelColorClass = "bg-brand-red";

function clampIndex(index: number, max: number) {
  return Math.max(0, Math.min(index, max));
}

interface ScrollytellingHomeProps {
  storySections: StorySectionType[];
}

export function ScrollytellingHome({ storySections }: ScrollytellingHomeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(HEADER_HEIGHT);

  const activeSection = storySections[activeIndex] ??
    storySections[0] ?? {
      id: "fallback",
      template: "fullColor",
      panelColor: DEFAULT_PANEL_COLOR_CLASS,
    };
  const isFirstSectionActive = activeIndex === 0;
  const transition = useMemo<Transition>(
    () =>
      shouldReduceMotion
        ? { duration: 0 }
        : { type: "spring", stiffness: 118, damping: 24, mass: 0.75 },
    [shouldReduceMotion],
  );

  const { scrollY } = useScroll({ container: containerRef });

  useMotionValueEvent(scrollY, "change", (latest) => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const nextIndex = clampIndex(
      Math.round(latest / container.clientHeight),
      storySections.length - 1,
    );

    setActiveIndex((previous) =>
      previous === nextIndex ? previous : nextIndex,
    );
  });

  const scrollToSection = (targetId: string) => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const element = container.querySelector<HTMLElement>(`#${targetId}`);

    if (!element) {
      return;
    }

    element.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div className="relative h-screen overflow-hidden bg-black text-white">
      <a
        href="#main-scrollytelling"
        className="sr-only rounded bg-black px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-yellow)]"
      >
        Skip to content
      </a>

      <FixedHeader
        activeNavKey={activeSection.navAccent}
        onNavigate={scrollToSection}
        panelColorClass={activeSection.panelColor ?? DEFAULT_PANEL_COLOR_CLASS}
        onHeightChange={(height) => {
          setHeaderHeight((previous) =>
            previous === height ? previous : height,
          );
        }}
      />

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <motion.video
          className="absolute inset-0 h-full w-full object-cover"
          src="/videos/grill-video.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          animate={{
            scale: imageScaleByTemplate[activeSection.template],
          }}
          transition={transition}
        />

        <motion.div
          className="absolute inset-0 bg-black"
          animate={{
            opacity: activeSection.template === "fullColor" ? 0 : 0.45,
          }}
          transition={transition}
        />

        <motion.div
          className={cn(
            "absolute bottom-0 left-0 z-20 transition-colors duration-500",
            activeSection.panelColor ?? DEFAULT_PANEL_COLOR_CLASS,
          )}
          style={{ top: headerHeight }}
          animate={{
            width: panelWidths[activeSection.template],
            opacity: activeSection.template === "bgImage" ? 0.9 : 1,
          }}
          transition={transition}
        >
          <div className="absolute top-0 right-0 h-full w-px bg-black/35" />
          <div className="absolute top-0 right-0 h-full w-12 from-black/15 to-transparent" />
        </motion.div>
      </div>

      <main
        id="main-scrollytelling"
        ref={containerRef}
        className={cn(
          "relative z-20 h-screen [touch-action:pan-y] snap-y snap-mandatory overflow-x-hidden overflow-y-auto overscroll-x-none",
          "scroll-smooth [scrollbar-color:var(--brand-yellow)_transparent] [scrollbar-width:thin]",
        )}
      >
        {storySections.map((section, index) => (
          <StorySection
            key={section.id}
            section={section}
            isActive={activeIndex === index}
            headerHeight={headerHeight}
            onCtaClick={scrollToSection}
            showHeroLogo={isFirstSectionActive}
          />
        ))}
      </main>
    </div>
  );
}
