"use client";

import { useEffect, useRef } from "react";

import { navItems } from "@/content/home-content";
import { cn } from "@/lib/cn";
import type { NavKey, PanelColorClass } from "@/types/scrollytelling";
import { KnivesIcon } from "@/components/brand/KnivesIcon";

interface FixedHeaderProps {
  activeNavKey?: NavKey;
  onNavigate: (targetId: string) => void;
  panelColorClass: PanelColorClass;
  onHeightChange?: (height: number) => void;
}

export function FixedHeader({
  activeNavKey,
  onNavigate,
  panelColorClass,
  onHeightChange,
}: FixedHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const useBlackHeaderText = panelColorClass.includes("bg-brand-yellow");

  useEffect(() => {
    const header = headerRef.current;

    if (!header || !onHeightChange) {
      return;
    }

    const updateHeight = () => {
      onHeightChange(Math.round(header.getBoundingClientRect().height));
    };

    updateHeight();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateHeight);

      return () => {
        window.removeEventListener("resize", updateHeight);
      };
    }

    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);

    return () => {
      observer.disconnect();
    };
  }, [onHeightChange]);

  return (
    <header
      ref={headerRef}
      className={cn(
        "fixed inset-x-0 top-0 z-40 backdrop-blur transition-colors duration-500",
        panelColorClass,
      )}
    >
      <div className="mx-auto flex h-[3.75rem] w-full max-w-[120rem] items-center justify-between gap-4 px-4 md:px-8">
        <button
          type="button"
          onClick={() => onNavigate("hero-sidebar")}
          className={cn(
            "inline-flex items-center rounded-sm p-1 transition outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-yellow)]",
            useBlackHeaderText
              ? "text-black hover:text-black/75"
              : "text-white hover:text-[var(--brand-yellow)]",
            "duration-500",
          )}
          aria-label="Scroll to top"
        >
          <KnivesIcon className="w-[1.5rem]" />
        </button>

        <nav aria-label="Primary" className="flex items-center gap-1 md:gap-2">
          {navItems.map((item) => {
            const isActive = activeNavKey === item.key;

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.targetId)}
                className={cn(
                  "rounded-sm px-3 py-1 text-[0.7rem] font-semibold tracking-[0.14em] uppercase transition outline-none md:px-4",
                  useBlackHeaderText ? "text-black" : "text-white",
                  "hover:bg-black/15 focus-visible:ring-2 focus-visible:ring-[var(--brand-yellow)]",
                  isActive &&
                    (useBlackHeaderText
                      ? "bg-black/15 text-black"
                      : "bg-black/15 text-black"),
                )}
              >
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onNavigate("book-now")}
            className="border-brand-yellow rounded-sm border bg-black px-3 py-1 text-[0.7rem] font-semibold tracking-[0.12em] text-white uppercase transition outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white md:px-5"
          >
            Book Now
          </button>
        </nav>
      </div>
    </header>
  );
}
