"use server";

import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth/session";
import {
  addReview,
  addReviewsBatch,
  deleteReview,
  toggleReviewActive,
  type ReviewScreenshot,
} from "@/lib/db/reviews";

export type ReviewActionResult = {
  ok: boolean;
  message: string;
  review?: ReviewScreenshot;
  reviews?: ReviewScreenshot[];
};

function revalidateReviewPages() {
  revalidatePath("/admin/reviews");
  revalidatePath("/");
  revalidatePath("/store");
  revalidatePath("/store/[slug]", "page");
}

export async function createReviewAction(input: {
  image: string;
}): Promise<ReviewActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Your admin session has expired. Please log in again." };
  }

  if (!input.image || !input.image.trim()) {
    return { ok: false, message: "Please provide or upload a review screenshot image." };
  }

  try {
    const created = addReview({
      image: input.image.trim(),
      active: true,
    });

    revalidateReviewPages();
    return { ok: true, message: "Review screenshot uploaded successfully.", review: created };
  } catch (err) {
    console.error("Failed to create review", err);
    return { ok: false, message: "Could not save the review screenshot." };
  }
}

export async function createReviewsBatchAction(images: string[]): Promise<ReviewActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Your admin session has expired. Please log in again." };
  }

  if (!images || images.length === 0) {
    return { ok: false, message: "No images provided." };
  }

  try {
    const created = addReviewsBatch(images);
    revalidateReviewPages();
    return {
      ok: true,
      message: `${created.length} review screenshot(s) uploaded successfully.`,
      reviews: created,
    };
  } catch (err) {
    console.error("Failed to create reviews batch", err);
    return { ok: false, message: "Could not save review screenshots." };
  }
}

export async function deleteReviewAction(id: string): Promise<ReviewActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Your admin session has expired." };
  }

  try {
    const success = deleteReview(id);
    if (success) {
      revalidateReviewPages();
      return { ok: true, message: "Review screenshot deleted." };
    }
    return { ok: false, message: "Review screenshot not found." };
  } catch (err) {
    console.error("Failed to delete review", err);
    return { ok: false, message: "Failed to delete review screenshot." };
  }
}

export async function toggleReviewActiveAction(id: string): Promise<ReviewActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Your admin session has expired." };
  }

  try {
    const success = toggleReviewActive(id);
    if (success) {
      revalidateReviewPages();
      return { ok: true, message: "Review visibility updated." };
    }
    return { ok: false, message: "Review screenshot not found." };
  } catch (err) {
    console.error("Failed to toggle review", err);
    return { ok: false, message: "Failed to update review visibility." };
  }
}
