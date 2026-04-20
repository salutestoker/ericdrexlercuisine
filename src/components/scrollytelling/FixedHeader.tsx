"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { navItems } from "@/content/home-content";
import { cn } from "@/lib/cn";
import type { NavKey, PanelColorClass } from "@/types/scrollytelling";

interface FixedHeaderProps {
  activeNavKey?: NavKey;
  onNavigate: (targetId: string) => void;
  panelColorClass: PanelColorClass;
  onHeightChange?: (height: number) => void;
}

const socialLinks = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Facebook", href: "https://facebook.com" },
];

export function FixedHeader({
  activeNavKey,
  onNavigate,
  panelColorClass,
  onHeightChange,
}: FixedHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const mobileMenuId = useId();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [measuredHeaderHeight, setMeasuredHeaderHeight] = useState(60);
  const useBlackHeaderText = panelColorClass.includes("bg-brand-yellow");

  useEffect(() => {
    const header = headerRef.current;

    if (!header) {
      return;
    }

    const updateHeight = () => {
      const nextHeight = Math.round(header.getBoundingClientRect().height);
      setMeasuredHeaderHeight(nextHeight);
      onHeightChange?.(nextHeight);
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

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");

    const onChange = () => {
      if (mediaQuery.matches) {
        setIsMobileMenuOpen(false);
      }
    };

    onChange();
    mediaQuery.addEventListener("change", onChange);

    return () => {
      mediaQuery.removeEventListener("change", onChange);
    };
  }, []);

  const handleNavigate = (targetId: string) => {
    setIsMobileMenuOpen(false);
    onNavigate(targetId);
  };

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          "fixed inset-x-0 top-0 z-[80] backdrop-blur transition-colors duration-500",
          panelColorClass,
        )}
      >
        <div className="mx-auto flex h-[3.75rem] w-full max-w-[120rem] items-center justify-between gap-4 px-4 md:px-8">
          <button
            type="button"
            onClick={() => handleNavigate("hero-sidebar")}
            className={cn(
              "inline-flex items-center rounded-sm p-1 transition outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-yellow)]",
              useBlackHeaderText ? "text-black" : "text-white",
              "duration-500",
            )}
            aria-label="Scroll to top"
          >
            <BrandLogo className="h-6 w-32" />
          </button>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 md:flex md:gap-2"
          >
            {navItems.map((item) => {
              const isActive = activeNavKey === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavigate(item.targetId)}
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
              onClick={() => handleNavigate("book-now")}
              className="border-brand-yellow rounded-sm border bg-black px-3 py-1 text-[0.7rem] font-semibold tracking-[0.12em] text-white uppercase transition outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white md:px-5"
            >
              Book Now
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((previous) => !previous)}
            className={cn(
              "relative z-[90] inline-flex items-center justify-center rounded-sm p-2 transition outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-yellow)] md:hidden",
              useBlackHeaderText ? "text-black" : "text-white",
            )}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls={mobileMenuId}
          >
            <span className="sr-only">Toggle navigation menu</span>
            <span className="relative h-6 w-6">
              <AnimatePresence mode="wait" initial={false}>
                {isMobileMenuOpen ? (
                  <motion.svg
                    key="close-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                    className="h-6 w-6"
                    initial={{ opacity: 0, rotate: -90, scale: 0.85 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.85 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18 18 6M6 6l12 12"
                    />
                  </motion.svg>
                ) : (
                  <motion.svg
                    key="menu-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                    className="h-6 w-6"
                    initial={{ opacity: 0, rotate: 90, scale: 0.85 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -90, scale: 0.85 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                    />
                  </motion.svg>
                )}
              </AnimatePresence>
            </span>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {isMobileMenuOpen ? (
          <motion.div
            id={mobileMenuId}
            className="fixed inset-0 z-[70] flex h-screen flex-col bg-black md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div
              className="flex h-full flex-col px-6 pb-8"
              style={{ paddingTop: measuredHeaderHeight + 24 }}
            >
              <nav aria-label="Mobile Primary" className="flex flex-col gap-3">
                {navItems.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleNavigate(item.targetId)}
                    className="rounded-sm border border-white/20 px-4 py-3 text-left text-sm font-semibold tracking-[0.14em] text-white uppercase transition outline-none hover:border-white/40 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[var(--brand-yellow)]"
                  >
                    {item.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => handleNavigate("book-now")}
                  className="border-brand-yellow rounded-sm border bg-black px-4 py-3 text-left text-sm font-semibold tracking-[0.12em] text-white uppercase transition outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white"
                >
                  Book Now
                </button>
              </nav>

              <div className="mt-auto border-t border-white/20 pt-6">
                <p className="text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
                  Social
                </p>
                <div className="mt-3 flex items-center gap-6">
                  {socialLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold tracking-[0.12em] text-white uppercase transition outline-none hover:text-[var(--brand-yellow)] focus-visible:ring-2 focus-visible:ring-[var(--brand-yellow)]"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
