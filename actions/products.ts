"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getAdminSession } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import {
  deletePreviewProduct,
  getPreviewProducts,
  savePreviewProducts,
  togglePreviewActive,
  togglePreviewFeatured,
  updatePreviewStock,
  upsertPreviewProduct,
  type StoreProduct,
} from "@/lib/db/products";
import { getPreviewCategories } from "@/lib/db/categories";
import { productSchema, type ProductInput } from "@/lib/validation/product";

export type ProductActionResult = { ok: boolean; message: string; product?: StoreProduct };
export type BulkProductOperation =
  | { type: "set-stock"; stock: number }
  | { type: "adjust-stock"; delta: number }
  | { type: "set-active"; active: boolean }
  | { type: "set-featured"; featured: boolean }
  | { type: "set-category"; categoryId: string | null }
  | { type: "delete" };
export type BulkProductActionResult = { ok: boolean; message: string; updated?: number };

const bulkProductIdsSchema = z
  .array(z.string().trim().min(1).max(128))
  .min(1, "Sélectionnez au moins un produit.")
  .max(5_000, "Vous pouvez modifier au maximum 5 000 produits à la fois.");

const bulkProductOperationSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("set-stock"), stock: z.number().int().min(0).max(999_999) }),
  z.object({ type: z.literal("adjust-stock"), delta: z.number().int().min(-999_999).max(999_999) }),
  z.object({ type: z.literal("set-active"), active: z.boolean() }),
  z.object({ type: z.literal("set-featured"), featured: z.boolean() }),
  z.object({ type: z.literal("set-category"), categoryId: z.string().trim().min(1).max(128).nullable() }),
  z.object({ type: z.literal("delete") }),
]);

function slugify(name: string): string {
  const s = name
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return s || "parfum";
}

async function generateUniqueSlug(name: string, excludeProductId?: string): Promise<string> {
  const base = slugify(name);
  let candidate = base;
  let counter = 1;

  if (process.env.USE_DEMO_DATA === "true") {
    const existing = getPreviewProducts();
    while (existing.some((p) => p.slug === candidate && p.id !== excludeProductId)) {
      counter++;
      candidate = `${base}-${counter}`;
    }
    return candidate;
  }

  try {
    while (true) {
      const found = await db.product.findUnique({
        where: { slug: candidate },
        select: { id: true },
      });
      if (!found || found.id === excludeProductId) {
        return candidate;
      }
      counter++;
      candidate = `${base}-${counter}`;
    }
  } catch {
    return candidate;
  }
}

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/store");
  revalidatePath("/store/[slug]", "page");
  revalidatePath("/admin");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/products");
}

function cleanArr(arr?: string[]): string[] {
  return (arr ?? []).map((s) => s.trim()).filter(Boolean);
}

function selectedCategoryIds(data: Pick<ProductInput, "categoryId" | "categoryIds">): string[] {
  const selected = cleanArr(data.categoryIds);
  const fallback = data.categoryId ? [data.categoryId] : [];
  return [...new Set(selected.length > 0 ? selected : fallback)];
}

function buildStoreProduct(
  id: string,
  slug: string,
  data: Omit<ProductInput, "id">,
  categoryIds: string[],
  categoryName: string | null,
): StoreProduct {
  const imgs = (data.images ?? []).filter(Boolean);
  return {
    id,
    slug,
    name: data.name,
    subtitle: data.subtitle ?? null,
    description: data.description,
    price: data.price,
    compareAtPrice: data.compareAtPrice ?? null,
    stock: data.stock,
    image: imgs[0] ?? "/images/odora-bottle-real.png",
    images: imgs.length ? imgs : ["/images/odora-bottle-real.png"],
    categoryId: categoryIds[0] ?? null,
    categoryIds,
    categoryName,
    size: data.size,
    topNotes: cleanArr(data.topNotes),
    heartNotes: cleanArr(data.heartNotes),
    baseNotes: cleanArr(data.baseNotes),
    featured: data.featured,
    active: data.active ?? true,
  };
}

export async function createProduct(input: ProductInput): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Votre session a expiré. Veuillez vous reconnecter." };

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Données invalides." };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, ...data } = parsed.data;
  const uniqueSlug = await generateUniqueSlug(data.name);
  const categoryIds = selectedCategoryIds(data);

  if (process.env.USE_DEMO_DATA === "true") {
    const selectedCategories = getPreviewCategories().filter((category) => categoryIds.includes(category.id));
    if (selectedCategories.length !== categoryIds.length) {
      return { ok: false, message: "Une catégorie sélectionnée est introuvable." };
    }
    const product = buildStoreProduct(`prod-${Date.now()}`, uniqueSlug, data, categoryIds, selectedCategories[0]?.name ?? null);
    upsertPreviewProduct(product);
    revalidateAll();
    return { ok: true, message: "Parfum créé avec succès.", product };
  }

  try {
    const selectedCategories = categoryIds.length
      ? await db.category.findMany({ where: { id: { in: categoryIds } }, select: { id: true, name: true } })
      : [];
    if (selectedCategories.length !== categoryIds.length) {
      return { ok: false, message: "Une catégorie sélectionnée est introuvable." };
    }
    const categoryById = new Map(selectedCategories.map((category) => [category.id, category]));

    const created = await db.product.create({
      data: {
        slug: uniqueSlug,
        name: data.name,
        subtitle: data.subtitle ?? null,
        description: data.description,
        price: data.price,
        compareAtPrice: data.compareAtPrice ?? null,
        stock: data.stock,
        images: (data.images ?? []).filter(Boolean),
        categoryId: categoryIds[0] ?? null,
        categoryIds,
        size: data.size,
        topNotes: cleanArr(data.topNotes),
        heartNotes: cleanArr(data.heartNotes),
        baseNotes: cleanArr(data.baseNotes),
        featured: data.featured,
        active: data.active ?? true,
      },
      include: { category: { select: { name: true } } },
    });

    revalidateAll();
    const imgs = created.images.length ? created.images : ["/images/odora-bottle-real.png"];
    return {
      ok: true,
      message: "Parfum créé avec succès.",
      product: {
        id: created.id,
        slug: created.slug,
        name: created.name,
        subtitle: created.subtitle,
        description: created.description,
        price: created.price.toNumber(),
        compareAtPrice: created.compareAtPrice?.toNumber() ?? null,
        stock: created.stock,
        image: imgs[0],
        images: imgs,
        categoryId: created.categoryId,
        categoryIds: created.categoryIds,
        categoryName: categoryById.get(categoryIds[0] ?? "")?.name ?? created.category?.name ?? null,
        size: created.size,
        topNotes: created.topNotes,
        heartNotes: created.heartNotes,
        baseNotes: created.baseNotes,
        featured: created.featured,
        active: created.active,
      },
    };
  } catch (err) {
    console.error("Product creation failed", err);
    return { ok: false, message: "Impossible de créer le parfum. Vérifiez que le slug est unique." };
  }
}

export async function updateProduct(productId: string, input: ProductInput): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Votre session a expiré." };

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Données invalides." };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, ...data } = parsed.data;
  const uniqueSlug = await generateUniqueSlug(data.name, productId);
  const categoryIds = selectedCategoryIds(data);

  if (process.env.USE_DEMO_DATA === "true") {
    const selectedCategories = getPreviewCategories().filter((category) => categoryIds.includes(category.id));
    if (selectedCategories.length !== categoryIds.length) {
      return { ok: false, message: "Une catégorie sélectionnée est introuvable." };
    }
    const product = buildStoreProduct(productId, uniqueSlug, data, categoryIds, selectedCategories[0]?.name ?? null);
    upsertPreviewProduct(product);
    revalidateAll();
    return { ok: true, message: `"${data.name}" mis à jour avec succès.`, product };
  }

  try {
    const selectedCategories = categoryIds.length
      ? await db.category.findMany({ where: { id: { in: categoryIds } }, select: { id: true, name: true } })
      : [];
    if (selectedCategories.length !== categoryIds.length) {
      return { ok: false, message: "Une catégorie sélectionnée est introuvable." };
    }
    const categoryById = new Map(selectedCategories.map((category) => [category.id, category]));

    const updated = await db.product.update({
      where: { id: productId },
      data: {
        slug: uniqueSlug,
        name: data.name,
        subtitle: data.subtitle ?? null,
        description: data.description,
        price: data.price,
        compareAtPrice: data.compareAtPrice ?? null,
        stock: data.stock,
        images: (data.images ?? []).filter(Boolean),
        categoryId: categoryIds[0] ?? null,
        categoryIds,
        size: data.size,
        topNotes: cleanArr(data.topNotes),
        heartNotes: cleanArr(data.heartNotes),
        baseNotes: cleanArr(data.baseNotes),
        featured: data.featured,
        active: data.active ?? true,
      },
      include: { category: { select: { name: true } } },
    });

    revalidateAll();
    const imgs = updated.images.length ? updated.images : ["/images/odora-bottle-real.png"];
    return {
      ok: true,
      message: `"${updated.name}" mis à jour avec succès.`,
      product: {
        id: updated.id,
        slug: updated.slug,
        name: updated.name,
        subtitle: updated.subtitle,
        description: updated.description,
        price: updated.price.toNumber(),
        compareAtPrice: updated.compareAtPrice?.toNumber() ?? null,
        stock: updated.stock,
        image: imgs[0],
        images: imgs,
        categoryId: updated.categoryId,
        categoryIds: updated.categoryIds,
        categoryName: categoryById.get(categoryIds[0] ?? "")?.name ?? updated.category?.name ?? null,
        size: updated.size,
        topNotes: updated.topNotes,
        heartNotes: updated.heartNotes,
        baseNotes: updated.baseNotes,
        featured: updated.featured,
        active: updated.active,
      },
    };
  } catch (err) {
    console.error("Product update failed", err);
    return { ok: false, message: "Impossible de mettre à jour le parfum." };
  }
}

export async function deleteProduct(productId: string): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Votre session a expiré." };

  if (process.env.USE_DEMO_DATA === "true") {
    deletePreviewProduct(productId);
    revalidateAll();
    return { ok: true, message: "Parfum supprimé." };
  }

  try {
    await db.product.delete({ where: { id: productId } });
    revalidateAll();
    return { ok: true, message: "Parfum supprimé." };
  } catch (err) {
    console.error("Delete failed", err);
    return { ok: false, message: "Impossible de supprimer ce parfum." };
  }
}

export async function quickUpdateStock(productId: string, newStock: number): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Votre session a expiré." };

  const validStock = Math.max(0, Math.floor(newStock));

  if (process.env.USE_DEMO_DATA === "true") {
    updatePreviewStock(productId, validStock);
    revalidateAll();
    return { ok: true, message: `Stock mis à jour à ${validStock}.` };
  }

  try {
    await db.product.update({ where: { id: productId }, data: { stock: validStock } });
    revalidateAll();
    return { ok: true, message: `Stock mis à jour à ${validStock}.` };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Impossible de mettre à jour le stock." };
  }
}

export async function toggleProductFeatured(productId: string): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Votre session a expiré." };

  if (process.env.USE_DEMO_DATA === "true") {
    togglePreviewFeatured(productId);
    revalidateAll();
    return { ok: true, message: "Statut en vedette mis à jour." };
  }

  try {
    const current = await db.product.findUnique({ where: { id: productId }, select: { featured: true } });
    if (!current) return { ok: false, message: "Produit introuvable." };
    await db.product.update({ where: { id: productId }, data: { featured: !current.featured } });
    revalidateAll();
    return { ok: true, message: "Statut en vedette mis à jour." };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Impossible de modifier la mise en vedette." };
  }
}

export async function toggleProductActive(productId: string): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Votre session a expiré." };

  if (process.env.USE_DEMO_DATA === "true") {
    togglePreviewActive(productId);
    revalidateAll();
    return { ok: true, message: "Statut d'activation mis à jour." };
  }

  try {
    const current = await db.product.findUnique({ where: { id: productId }, select: { active: true } });
    if (!current) return { ok: false, message: "Produit introuvable." };
    await db.product.update({ where: { id: productId }, data: { active: !current.active } });
    revalidateAll();
    return { ok: true, message: "Statut d'activation mis à jour." };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Impossible de modifier l'état actif." };
  }
}

export async function bulkUpdateProducts(
  productIds: string[],
  operation: BulkProductOperation,
): Promise<BulkProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Votre session a expiré. Veuillez vous reconnecter." };

  const parsedIds = bulkProductIdsSchema.safeParse(productIds);
  if (!parsedIds.success) {
    return { ok: false, message: parsedIds.error.issues[0]?.message ?? "Sélection invalide." };
  }

  const parsedOperation = bulkProductOperationSchema.safeParse(operation);
  if (!parsedOperation.success) {
    return { ok: false, message: parsedOperation.error.issues[0]?.message ?? "Action groupée invalide." };
  }

  const ids = [...new Set(parsedIds.data)];
  const nextOperation = parsedOperation.data;

  if (process.env.USE_DEMO_DATA === "true") {
    const selectedIds = new Set(ids);
    const currentProducts = getPreviewProducts();
    const updated = currentProducts.filter((product) => selectedIds.has(product.id)).length;

    if (nextOperation.type === "delete") {
      savePreviewProducts(currentProducts.filter((product) => !selectedIds.has(product.id)));
    } else {
      let categoryName: string | null = null;
      if (nextOperation.type === "set-category" && nextOperation.categoryId) {
        const category = getPreviewCategories().find((item) => item.id === nextOperation.categoryId);
        if (!category) return { ok: false, message: "La catégorie sélectionnée est introuvable." };
        categoryName = category.name;
      }

      savePreviewProducts(currentProducts.map((product) => {
        if (!selectedIds.has(product.id)) return product;

        switch (nextOperation.type) {
          case "set-stock":
            return { ...product, stock: nextOperation.stock };
          case "adjust-stock":
            return { ...product, stock: Math.max(0, product.stock + nextOperation.delta) };
          case "set-active":
            return { ...product, active: nextOperation.active };
          case "set-featured":
            return { ...product, featured: nextOperation.featured };
          case "set-category":
            return {
              ...product,
              categoryId: nextOperation.categoryId,
              categoryIds: nextOperation.categoryId ? [nextOperation.categoryId] : [],
              categoryName,
            };
        }
      }));
    }

    revalidateAll();
    const message = nextOperation.type === "delete"
      ? `${updated} produit${updated === 1 ? "" : "s"} supprimé${updated === 1 ? "" : "s"}.`
      : `${updated} produit${updated === 1 ? "" : "s"} mis à jour.`;
    return { ok: true, message, updated };
  }

  try {
    let updated = 0;

    switch (nextOperation.type) {
      case "set-stock": {
        const result = await db.product.updateMany({
          where: { id: { in: ids } },
          data: { stock: nextOperation.stock },
        });
        updated = result.count;
        break;
      }
      case "adjust-stock": {
        if (nextOperation.delta >= 0) {
          const result = await db.product.updateMany({
            where: { id: { in: ids } },
            data: { stock: { increment: nextOperation.delta } },
          });
          updated = result.count;
        } else {
          const decrease = Math.abs(nextOperation.delta);
          const [zeroed, decreased] = await db.$transaction([
            db.product.updateMany({
              where: { id: { in: ids }, stock: { lt: decrease } },
              data: { stock: 0 },
            }),
            db.product.updateMany({
              where: { id: { in: ids }, stock: { gte: decrease } },
              data: { stock: { decrement: decrease } },
            }),
          ]);
          updated = zeroed.count + decreased.count;
        }
        break;
      }
      case "set-active": {
        const result = await db.product.updateMany({
          where: { id: { in: ids } },
          data: { active: nextOperation.active },
        });
        updated = result.count;
        break;
      }
      case "set-featured": {
        const result = await db.product.updateMany({
          where: { id: { in: ids } },
          data: { featured: nextOperation.featured },
        });
        updated = result.count;
        break;
      }
      case "set-category": {
        if (nextOperation.categoryId) {
          const category = await db.category.findUnique({
            where: { id: nextOperation.categoryId },
            select: { id: true },
          });
          if (!category) return { ok: false, message: "La catégorie sélectionnée est introuvable." };
        }
        const result = await db.product.updateMany({
          where: { id: { in: ids } },
          data: {
            categoryId: nextOperation.categoryId,
            categoryIds: nextOperation.categoryId ? [nextOperation.categoryId] : [],
          },
        });
        updated = result.count;
        break;
      }
      case "delete": {
        const result = await db.product.deleteMany({ where: { id: { in: ids } } });
        updated = result.count;
        break;
      }
    }

    revalidateAll();
    const message = nextOperation.type === "delete"
      ? `${updated} produit${updated === 1 ? "" : "s"} supprimé${updated === 1 ? "" : "s"}.`
      : `${updated} produit${updated === 1 ? "" : "s"} mis à jour.`;
    return { ok: true, message, updated };
  } catch (err) {
    console.error("Bulk product update failed", err);
    return { ok: false, message: "Impossible d’appliquer cette action groupée. Réessayez." };
  }
}
