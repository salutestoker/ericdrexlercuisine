"use client";

import { motion } from "framer-motion";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/cn";
import type { StorySection as StorySectionType } from "@/types/scrollytelling";

import { Infinite3DCarousel } from "./Infinite3DCarousel";
import NextImage from "next/image";

const DEFAULT_PANEL_COLOR_CLASS = "bg-brand-red";

interface StorySectionProps {
  section: StorySectionType;
  isActive: boolean;
  headerHeight: number;
  onCtaClick: (targetId: string) => void;
  showHeroLogo: boolean;
}

export function StorySection({
  section,
  isActive,
  headerHeight,
  onCtaClick,
  showHeroLogo,
}: StorySectionProps) {
  const isSidebar = section.template === "sidebar";
  const isFullColor = section.template === "fullColor";
  const isBgImage = section.template === "bgImage";
  const useBlackText = section.useBlackText ?? false;
  const sectionTitleId = `${section.id}-title`;
  const hasBodyContent = Boolean(
    section.eyebrow || section.title || section.description || section.ctaLabel,
  );

  return (
    <section
      id={section.id}
      data-template={section.template}
      aria-labelledby={section.title ? sectionTitleId : undefined}
      aria-label={section.title ? undefined : section.id}
      className="relative z-10 flex h-screen snap-start items-stretch"
      style={{ paddingTop: `${headerHeight}px` }}
    >
      {section.id === "hero-sidebar" && (
        <>
          <div className="pointer-events-none absolute top-2/5 left-1/2 z-30 -translate-1/2">
            <BrandLogo
              className={cn(
                "pointer-events-none mx-auto mb-7 w-[min(65vw,80rem)] drop-shadow-[0_8px_8px_rgba(0,0,0,0.35)]",
                "transition-opacity duration-500",
                showHeroLogo ? "opacity-100" : "opacity-0",
              )}
            />
          </div>
          <div className="fixed bottom-0 z-100 w-screen">
            <NextImage
              src="/images/drex-full.png"
              alt="Eric Drexler"
              width={1300}
              height={519}
              className={cn(
                "mx-auto h-auto w-full max-w-1/2 translate-y-[20%]",
                showHeroLogo ? "opacity-100" : "opacity-0",
              )}
              draggable={false}
              loading="eager"
            />
          </div>
        </>
      )}

      {section.carousel?.slides?.length ? (
        <>
          <div className="absolute inset-x-0 bottom-[-10%] z-10 overflow-visible px-2 md:px-3">
            <Infinite3DCarousel
              block={section.carousel}
              isActive={isActive}
              className="mx-auto w-[clamp(78rem,145vw,132rem)] max-w-none"
            />
          </div>
          {isSidebar ? (
            <div
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 z-20 w-[clamp(10rem,40vw,27rem)]",
                section.panelColor ?? DEFAULT_PANEL_COLOR_CLASS,
              )}
            />
          ) : null}
        </>
      ) : null}

      <div
        className={cn(
          "mx-auto grid h-full w-full max-w-[120rem] px-5 pb-10 md:px-10",
          isSidebar && "items-center",
          isFullColor && "place-items-center",
          isBgImage && "items-end",
        )}
        style={
          isSidebar
            ? { paddingInlineStart: "clamp(10.75rem, 41vw, 27rem)" }
            : undefined
        }
      >
        {hasBodyContent && (
          <motion.div
            initial={false}
            animate={isActive ? "active" : "idle"}
            variants={{
              active: { opacity: 1, y: 0, scale: 1 },
              idle: { opacity: 0.64, y: 24, scale: 0.98 },
            }}
            transition={{
              type: "spring",
              stiffness: 130,
              damping: 20,
              mass: 0.8,
            }}
            className={cn(
              "max-w-4xl",
              useBlackText ? "text-black" : "text-white",
              isSidebar && "justify-self-center text-center",
              isFullColor && "text-center",
              isBgImage && "pb-8 md:pb-14",
            )}
          >
            {section.eyebrow && (
              <p
                className={cn(
                  "mb-3 text-xs font-semibold tracking-[0.35em] uppercase md:text-sm",
                  useBlackText ? "text-black/85" : "text-[var(--brand-yellow)]",
                )}
              >
                {section.eyebrow}
              </p>
            )}

            {section.title && (
              <h2
                id={sectionTitleId}
                className={cn(
                  "text-3xl leading-[1.05] font-semibold tracking-[0.06em] text-balance uppercase md:text-5xl lg:text-6xl",
                  isSidebar && section.id === "hero-sidebar" && "sr-only",
                )}
              >
                {section.title}
              </h2>
            )}

            {section.description && (
              <p
                className={cn(
                  "mt-4 max-w-3xl text-base leading-relaxed md:text-lg",
                  useBlackText ? "text-black/90" : "text-white/92",
                  isSidebar && "mx-auto",
                  isFullColor && "mx-auto max-w-2xl",
                )}
              >
                {section.description}
              </p>
            )}

            {section.ctaLabel && (
              <button
                type="button"
                onClick={() => onCtaClick("book-now")}
                className={cn(
                  "mt-7 inline-flex items-center rounded-sm border px-5 py-3 text-xs font-semibold tracking-[0.18em] uppercase transition outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-yellow)] md:text-sm",
                  useBlackText
                    ? "border-black/70 text-black hover:bg-black hover:text-white"
                    : "border-white/70 text-white hover:bg-white hover:text-black",
                )}
              >
                {section.ctaLabel}
              </button>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
}
