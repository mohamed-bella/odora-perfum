import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

export type ReviewScreenshot = {
  id: string;
  image: string;
  active: boolean;
  createdAt: string;
  clientName?: string;
  rating?: number;
  comment?: string;
};

const defaultReviews: ReviewScreenshot[] = [];

function getFilePath(): string {
  return resolve(process.cwd(), "data", "reviews.json");
}

export function getReviews(options?: { includeInactive?: boolean }): ReviewScreenshot[] {
  const filePath = getFilePath();
  try {
    if (existsSync(filePath)) {
      const raw = readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((r) => (options?.includeInactive ? true : r.active));
      }
    }
  } catch (err) {
    console.error("Failed to read reviews.json", err);
  }

  // If file doesn't exist, create it with default samples
  saveReviews(defaultReviews);
  return options?.includeInactive
    ? defaultReviews
    : defaultReviews.filter((r) => r.active);
}

export function saveReviews(reviews: ReviewScreenshot[]): void {
  try {
    const dir = resolve(process.cwd(), "data");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(getFilePath(), JSON.stringify(reviews, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write reviews.json", err);
  }
}

export function addReview(data: Omit<ReviewScreenshot, "id" | "createdAt">): ReviewScreenshot {
  const current = getReviews({ includeInactive: true });
  const newReview: ReviewScreenshot = {
    ...data,
    id: `rev-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  current.unshift(newReview);
  saveReviews(current);
  return newReview;
}

export function addReviewsBatch(images: string[]): ReviewScreenshot[] {
  const current = getReviews({ includeInactive: true });
  const newReviews: ReviewScreenshot[] = images
    .map((img) => img.trim())
    .filter(Boolean)
    .map((img, idx) => ({
      id: `rev-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 7)}`,
      image: img,
      active: true,
      createdAt: new Date().toISOString(),
    }));
  const updated = [...newReviews, ...current];
  saveReviews(updated);
  return newReviews;
}

export function deleteReview(id: string): boolean {
  const current = getReviews({ includeInactive: true });
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length !== current.length) {
    saveReviews(filtered);
    return true;
  }
  return false;
}

export function toggleReviewActive(id: string): boolean {
  const current = getReviews({ includeInactive: true });
  const target = current.find((r) => r.id === id);
  if (target) {
    target.active = !target.active;
    saveReviews(current);
    return true;
  }
  return false;
}
