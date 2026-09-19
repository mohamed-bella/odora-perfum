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
    return { ok: false, message: "Votre session admin a expiré. Veuillez vous reconnecter." };
  }

  if (!input.image || !input.image.trim()) {
    return { ok: false, message: "Veuillez fournir ou téléverser une capture d'écran d'avis." };
  }

  try {
    const created = addReview({
      image: input.image.trim(),
      active: true,
    });

    revalidateReviewPages();
    return { ok: true, message: "Capture d'écran d'avis ajoutée avec succès.", review: created };
  } catch (err) {
    console.error("Failed to create review", err);
    return { ok: false, message: "Impossible d'enregistrer l'avis client." };
  }
}

export async function createReviewsBatchAction(images: string[]): Promise<ReviewActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Votre session admin a expiré. Veuillez vous reconnecter." };
  }

  if (!images || images.length === 0) {
    return { ok: false, message: "Aucune image fournie." };
  }

  try {
    const created = addReviewsBatch(images);
    revalidateReviewPages();
    return {
      ok: true,
      message: `${created.length} capture(s) d'écran d'avis ajoutée(s) avec succès.`,
      reviews: created,
    };
  } catch (err) {
    console.error("Failed to create reviews batch", err);
    return { ok: false, message: "Impossible d'enregistrer les captures d'avis." };
  }
}

export async function deleteReviewAction(id: string): Promise<ReviewActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Votre session admin a expiré." };
  }

  try {
    const success = deleteReview(id);
    if (success) {
      revalidateReviewPages();
      return { ok: true, message: "Capture d'écran d'avis supprimée." };
    }
    return { ok: false, message: "Capture d'écran d'avis introuvable." };
  } catch (err) {
    console.error("Failed to delete review", err);
    return { ok: false, message: "Échec de la suppression de la capture d'écran d'avis." };
  }
}

export async function toggleReviewActiveAction(id: string): Promise<ReviewActionResult> {
  const session = await getAdminSession();
  if (!session) {
    return { ok: false, message: "Votre session admin a expiré." };
  }

  try {
    const success = toggleReviewActive(id);
    if (success) {
      revalidateReviewPages();
      return { ok: true, message: "Visibilité de l'avis mise à jour." };
    }
    return { ok: false, message: "Capture d'écran d'avis introuvable." };
  } catch (err) {
    console.error("Failed to toggle review", err);
    return { ok: false, message: "Échec de la mise à jour de la visibilité de l'avis." };
  }
}
