import "server-only";

import { readdir } from "node:fs/promises";
import path from "node:path";

import { storySections } from "@/content/home-content";
import type { CarouselSlide, StorySection } from "@/types/scrollytelling";

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
  ".svg",
]);

function toTitle(value: string) {
  return value
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function sanitizeId(value: string) {
  return value
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function toPublicImagePath(dir: string, filename: string) {
  return `/images/${dir}/${encodeURIComponent(filename)}`;
}

async function slidesFromImageDirectory(dir: string): Promise<CarouselSlide[]> {
  const absoluteDir = path.join(process.cwd(), "public", "images", dir);

  let entries;

  try {
    entries = await readdir(absoluteDir, { withFileTypes: true });
  } catch {
    return [];
  }

  const files = entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((filename) =>
      IMAGE_EXTENSIONS.has(path.extname(filename).toLowerCase()),
    )
    .sort((first, second) =>
      first.localeCompare(second, undefined, {
        numeric: true,
        sensitivity: "base",
      }),
    );

  return files.map((filename, index) => ({
    id: `${sanitizeId(dir)}-${sanitizeId(filename) || String(index + 1)}`,
    src: toPublicImagePath(dir, filename),
    alt: toTitle(filename),
  }));
}

export async function getStorySections(): Promise<StorySection[]> {
  return Promise.all(
    storySections.map(async (section) => {
      if (!section.carousel) {
        return section;
      }

      const explicitSlides = section.carousel.slides ?? [];

      if (explicitSlides.length > 0 || !section.carousel.imageDir) {
        return section;
      }

      const directorySlides = await slidesFromImageDirectory(
        section.carousel.imageDir,
      );

      return {
        ...section,
        carousel: {
          ...section.carousel,
          slides: directorySlides,
        },
      };
    }),
  );
}
