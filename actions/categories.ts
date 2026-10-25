"use server";

import { revalidatePath } from "next/cache";

import { getAdminSession } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { deletePreviewCategory, upsertPreviewCategory, type StoreCategory } from "@/lib/db/categories";
import { categorySchema, type CategoryInput } from "@/lib/validation/category";

export type CategoryActionResult = { ok: boolean; message: string; category?: StoreCategory };

function categoryErrorMessage(error: unknown, operation: "create" | "update") {
  if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
    return "Impossible de créer la catégorie : ce slug est déjà utilisé.";
  }

  console.error(`Category ${operation} failed`, error);
  return "La base de données est indisponible depuis Vercel. Vérifiez la connexion PostgreSQL puis réessayez.";
}

function revalidate() {
  revalidatePath("/admin/categories");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  revalidatePath("/store");
}

export async function createCategory(input: CategoryInput): Promise<CategoryActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Votre session a expiré. Veuillez vous reconnecter." };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Données invalides." };

  if (process.env.USE_DEMO_DATA === "true") {
    const cat: StoreCategory = {
      id: `cat-${Date.now()}`,
      slug: parsed.data.slug,
      name: parsed.data.name,
      image: parsed.data.image ?? null,
      sortOrder: parsed.data.sortOrder,
      active: parsed.data.active,
    };
    upsertPreviewCategory(cat);
    revalidate();
    return { ok: true, message: "Catégorie créée avec succès.", category: cat };
  }

  try {
    const row = await db.category.create({
      data: {
        slug: parsed.data.slug,
        name: parsed.data.name,
        image: parsed.data.image ?? null,
        sortOrder: parsed.data.sortOrder,
        active: parsed.data.active,
      },
    });
    revalidate();
    return {
      ok: true,
      message: "Catégorie créée avec succès.",
      category: { id: row.id, slug: row.slug, name: row.name, image: row.image, sortOrder: row.sortOrder, active: row.active },
    };
  } catch (err) {
    return { ok: false, message: categoryErrorMessage(err, "create") };
  }
}

export async function updateCategory(id: string, input: CategoryInput): Promise<CategoryActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Votre session a expiré. Veuillez vous reconnecter." };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Données invalides." };

  if (process.env.USE_DEMO_DATA === "true") {
    const cat: StoreCategory = { id, ...parsed.data, image: parsed.data.image ?? null };
    upsertPreviewCategory(cat);
    revalidate();
    return { ok: true, message: "Catégorie mise à jour.", category: cat };
  }

  try {
    const row = await db.category.update({
      where: { id },
      data: {
        slug: parsed.data.slug,
        name: parsed.data.name,
        image: parsed.data.image ?? null,
        sortOrder: parsed.data.sortOrder,
        active: parsed.data.active,
      },
    });
    revalidate();
    return {
      ok: true,
      message: "Catégorie mise à jour.",
      category: { id: row.id, slug: row.slug, name: row.name, image: row.image, sortOrder: row.sortOrder, active: row.active },
    };
  } catch (err) {
    return { ok: false, message: categoryErrorMessage(err, "update") };
  }
}

export async function deleteCategory(id: string): Promise<CategoryActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Votre session a expiré. Veuillez vous reconnecter." };

  if (process.env.USE_DEMO_DATA === "true") {
    deletePreviewCategory(id);
    revalidate();
    return { ok: true, message: "Catégorie supprimée." };
  }

  try {
    await db.category.delete({ where: { id } });
    revalidate();
    return { ok: true, message: "Catégorie supprimée." };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Impossible de supprimer la catégorie. Des produits y sont peut-être encore rattachés." };
  }
}
