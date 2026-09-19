"use server";

import { revalidatePath } from "next/cache";

import { getAdminSession } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { deletePreviewCategory, upsertPreviewCategory, type StoreCategory } from "@/lib/db/categories";
import { categorySchema, type CategoryInput } from "@/lib/validation/category";

export type CategoryActionResult = { ok: boolean; message: string; category?: StoreCategory };

function revalidate() {
  revalidatePath("/admin/categories");
  revalidatePath("/admin/dashboard");
  revalidatePath("/");
  revalidatePath("/store");
}

export async function createCategory(input: CategoryInput): Promise<CategoryActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Your session has expired." };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid data." };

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
    return { ok: true, message: "Category created.", category: cat };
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
      message: "Category created.",
      category: { id: row.id, slug: row.slug, name: row.name, image: row.image, sortOrder: row.sortOrder, active: row.active },
    };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Could not create category. Check the slug is unique." };
  }
}

export async function updateCategory(id: string, input: CategoryInput): Promise<CategoryActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Your session has expired." };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid data." };

  if (process.env.USE_DEMO_DATA === "true") {
    const cat: StoreCategory = { id, ...parsed.data, image: parsed.data.image ?? null };
    upsertPreviewCategory(cat);
    revalidate();
    return { ok: true, message: "Category updated.", category: cat };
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
      message: "Category updated.",
      category: { id: row.id, slug: row.slug, name: row.name, image: row.image, sortOrder: row.sortOrder, active: row.active },
    };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Could not update category." };
  }
}

export async function deleteCategory(id: string): Promise<CategoryActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Your session has expired." };

  if (process.env.USE_DEMO_DATA === "true") {
    deletePreviewCategory(id);
    revalidate();
    return { ok: true, message: "Category deleted." };
  }

  try {
    await db.category.delete({ where: { id } });
    revalidate();
    return { ok: true, message: "Category deleted." };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Could not delete category. It may still have products assigned." };
  }
}
