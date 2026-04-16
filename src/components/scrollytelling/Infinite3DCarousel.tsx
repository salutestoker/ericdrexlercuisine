"use client";

import { useReducedMotion } from "framer-motion";
import NextImage from "next/image";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/cn";
import type {
  CarouselSlide,
  InfiniteCarouselBlock,
} from "@/types/scrollytelling";

interface Infinite3DCarouselProps {
  block: InfiniteCarouselBlock;
  isActive: boolean;
  className?: string;
}

const EMPTY_SLIDES: CarouselSlide[] = [];
const DEFAULT_VISIBLE_CARDS = 6;
const MAX_VISIBLE_CARDS = 12;

const MAX_ROTATION = 34;
const MAX_DEPTH = 240;
const MIN_SCALE = 0.74;
const SCALE_RANGE = 0.3;

function mod(value: number, modulus: number) {
  if (modulus <= 0) {
    return value;
  }

  return ((value % modulus) + modulus) % modulus;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function getReferenceWidth(stage: HTMLDivElement) {
  const parentWidth = stage.parentElement?.clientWidth ?? 0;
  const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 0;

  return Math.max(parentWidth, viewportWidth, stage.clientWidth, 1);
}

function preferredStep(viewportWidth: number, visibleCards: number) {
  const safeVisibleCards = clamp(
    Math.round(visibleCards),
    1,
    MAX_VISIBLE_CARDS,
  );
  const denominator = Math.max(safeVisibleCards - 1, 1);
  const baseStep = (viewportWidth / denominator) * 1.08;

  return clamp(baseStep, 140, 380);
}

function transformForScreenX(screenX: number, viewportHalf: number) {
  const normalized = clamp(screenX / Math.max(viewportHalf, 1), -1, 1);
  const distanceRatio = Math.abs(normalized);
  const centerFactor = 1 - distanceRatio;

  const rotateY = -normalized * MAX_ROTATION;
  const depth = centerFactor * MAX_DEPTH;
  const scale = MIN_SCALE + centerFactor * SCALE_RANGE;

  return {
    depth,
    distanceRatio,
    transform: `translate3d(${screenX}px, -50%, ${depth}px) translateX(-50%) rotateY(${rotateY}deg) scale(${scale})`,
  };
}

function applyTransforms({
  stage,
  cards,
  slides,
  scrollX,
  visibleCards,
  nowMs,
  previousPositions,
  hiddenUntil,
}: {
  stage: HTMLDivElement;
  cards: Array<HTMLElement | null>;
  slides: CarouselSlide[];
  scrollX: number;
  visibleCards: number;
  nowMs: number;
  previousPositions: number[];
  hiddenUntil: number[];
}) {
  const viewportHalf = stage.clientWidth * 0.5;
  const step = preferredStep(getReferenceWidth(stage), visibleCards);
  const track = step * slides.length;
  const halfTrack = track * 0.5;
  const positions = slides.map((_, index) => {
    let position = index * step - scrollX;

    if (position < -halfTrack) {
      position += track;
    }

    if (position > halfTrack) {
      position -= track;
    }

    return {
      index,
      position,
      distanceInSteps: Math.abs(position / Math.max(step, 1)),
    };
  });

  const visibleSet = new Set(
    positions
      .slice()
      .sort((a, b) => a.distanceInSteps - b.distanceInSteps)
      .slice(0, Math.min(visibleCards, slides.length))
      .map(({ index }) => index),
  );

  for (const { index, position } of positions) {
    const card = cards[index];

    if (!card) {
      continue;
    }

    const previousPosition = previousPositions[index];
    const wrappedLeftToRight =
      typeof previousPosition === "number" &&
      previousPosition < 0 &&
      position > 0 &&
      position - previousPosition > step * 1.5;

    if (wrappedLeftToRight) {
      hiddenUntil[index] = nowMs + 120;
    }

    previousPositions[index] = position;

    const isTemporarilyHidden = (hiddenUntil[index] ?? 0) > nowMs;

    if (!visibleSet.has(index) || isTemporarilyHidden) {
      card.style.visibility = "hidden";
      card.style.pointerEvents = "none";
      card.style.opacity = "0";
      card.style.filter = "none";
      card.style.zIndex = "0";
      continue;
    }

    const { transform, depth, distanceRatio } = transformForScreenX(
      position,
      viewportHalf,
    );

    card.style.visibility = "visible";
    card.style.pointerEvents = "none";
    card.style.transform = transform;
    card.style.zIndex = String(400 + Math.round(depth));
    card.style.opacity = "1";
    card.style.filter = `blur(${Math.max(0, distanceRatio - 0.72) * 4.5}px)`;
  }
}

export function Infinite3DCarousel({
  block,
  isActive,
  className,
}: Infinite3DCarouselProps) {
  const shouldReduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Array<HTMLElement | null>>([]);

  const scrollXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const previousPositionsRef = useRef<number[]>([]);
  const hiddenUntilRef = useRef<number[]>([]);

  const slides = block.slides ?? EMPTY_SLIDES;
  const visibleCards = clamp(
    Math.round(block.visibleCards ?? DEFAULT_VISIBLE_CARDS),
    1,
    MAX_VISIBLE_CARDS,
  );
  const shouldAutoplay =
    (block.autoPlay ?? true) && !shouldReduceMotion && isActive;

  const isReady = slides.length > 1;
  const ariaLabel = block.ariaLabel ?? "Infinite 3D carousel";

  const setCardRef = (element: HTMLElement | null, index: number) => {
    cardsRef.current[index] = element;
  };

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const tick = (time: number) => {
      const stage = stageRef.current;

      if (!stage) {
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      const dt =
        lastTimeRef.current > 0
          ? Math.min(0.04, (time - lastTimeRef.current) / 1000)
          : 0;

      lastTimeRef.current = time;

      const step = preferredStep(getReferenceWidth(stage), visibleCards);
      const track = step * slides.length;

      if (track > 0) {
        const autoVelocity = shouldAutoplay ? (block.autoSpeed ?? 34) : 0;

        scrollXRef.current = mod(scrollXRef.current + autoVelocity * dt, track);

        applyTransforms({
          stage,
          cards: cardsRef.current,
          slides,
          scrollX: scrollXRef.current,
          visibleCards,
          nowMs: time,
          previousPositions: previousPositionsRef.current,
          hiddenUntil: hiddenUntilRef.current,
        });
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = null;
      lastTimeRef.current = 0;
    };
  }, [block.autoSpeed, isReady, shouldAutoplay, slides, visibleCards]);

  useEffect(() => {
    const stage = stageRef.current;

    if (!stage || !isReady) {
      return;
    }

    const onResize = () => {
      const step = preferredStep(getReferenceWidth(stage), visibleCards);
      scrollXRef.current = mod(scrollXRef.current, step * slides.length);

      applyTransforms({
        stage,
        cards: cardsRef.current,
        slides,
        scrollX: scrollXRef.current,
        visibleCards,
        nowMs: performance.now(),
        previousPositions: previousPositionsRef.current,
        hiddenUntil: hiddenUntilRef.current,
      });
    };

    onResize();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, [isReady, slides, visibleCards]);

  useEffect(() => {
    previousPositionsRef.current = [];
    hiddenUntilRef.current = [];
  }, [slides, visibleCards]);

  if (!slides.length) {
    return null;
  }

  return (
    <section
      ref={stageRef}
      aria-label={ariaLabel}
      className={cn(
        "pointer-events-none relative h-[clamp(20rem,50vh,30rem)] w-full overflow-visible [perspective:2400px]",
        className,
      )}
    >
      <div className="absolute inset-0 [transform-style:preserve-3d]">
        {slides.map((slide, index) => (
          <article
            key={slide.id}
            ref={(element) => setCardRef(element, index)}
            data-carousel-card
            className={cn(
              "absolute top-[60%] left-1/2 h-[clamp(14rem,36vh,21rem)] w-[clamp(13rem,12.5vw,11.75rem)] -translate-x-1/2 -translate-y-1/2",
              "overflow-hidden rounded-[1rem] border border-white/70 shadow-[0_22px_36px_rgba(0,0,0,0.55)] select-none",
              "transition-transform duration-150 ease-out [backface-visibility:hidden]",
            )}
            aria-label={slide.alt}
          >
            <NextImage
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="(max-width: 768px) 38vw, 12.5vw"
              className="h-full w-full object-cover"
              draggable={false}
              priority={index < 2}
              loading={index < 3 ? "eager" : "lazy"}
            />
          </article>
        ))}
      </div>
    </section>
  );
}
