"use server";

import { revalidatePath } from "next/cache";

import { getAdminSession } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import {
  deletePreviewProduct,
  getPreviewProducts,
  togglePreviewActive,
  togglePreviewFeatured,
  updatePreviewStock,
  upsertPreviewProduct,
  type StoreProduct,
} from "@/lib/db/products";
import { productSchema, type ProductInput } from "@/lib/validation/product";

export type ProductActionResult = { ok: boolean; message: string; product?: StoreProduct };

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

function buildStoreProduct(id: string, slug: string, data: Omit<ProductInput, "id">, categoryName: string | null): StoreProduct {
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
    categoryId: data.categoryId ?? null,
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
  if (!session) return { ok: false, message: "Your session has expired. Please log in again." };

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid data." };

  const { id: _id, ...data } = parsed.data;
  const uniqueSlug = await generateUniqueSlug(data.name);

  if (process.env.USE_DEMO_DATA === "true") {
    const product = buildStoreProduct(`prod-${Date.now()}`, uniqueSlug, data, data.categoryId ?? null);
    upsertPreviewProduct(product);
    revalidateAll();
    return { ok: true, message: "Fragrance created.", product };
  }

  try {
    // Resolve category name for snapshot
    let categoryName: string | null = null;
    if (data.categoryId) {
      const cat = await db.category.findUnique({ where: { id: data.categoryId }, select: { name: true } });
      categoryName = cat?.name ?? null;
    }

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
        categoryId: data.categoryId ?? null,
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
      message: "Fragrance created.",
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
        categoryName: created.category?.name ?? null,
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
    return { ok: false, message: "Could not create the product. Check that the slug is unique." };
  }
}

export async function updateProduct(productId: string, input: ProductInput): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Your session has expired." };

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid data." };

  const { id: _id, ...data } = parsed.data;
  const uniqueSlug = await generateUniqueSlug(data.name, productId);

  if (process.env.USE_DEMO_DATA === "true") {
    const product = buildStoreProduct(productId, uniqueSlug, data, data.categoryId ?? null);
    upsertPreviewProduct(product);
    revalidateAll();
    return { ok: true, message: `Updated "${data.name}" successfully.`, product };
  }

  try {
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
        categoryId: data.categoryId ?? null,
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
      message: `Updated "${updated.name}" successfully.`,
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
        categoryName: updated.category?.name ?? null,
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
    return { ok: false, message: "Could not update the fragrance." };
  }
}

export async function deleteProduct(productId: string): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Your session has expired." };

  if (process.env.USE_DEMO_DATA === "true") {
    deletePreviewProduct(productId);
    revalidateAll();
    return { ok: true, message: "Fragrance deleted." };
  }

  try {
    await db.product.delete({ where: { id: productId } });
    revalidateAll();
    return { ok: true, message: "Fragrance deleted." };
  } catch (err) {
    console.error("Delete failed", err);
    return { ok: false, message: "Could not delete this fragrance." };
  }
}

export async function quickUpdateStock(productId: string, newStock: number): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Your session has expired." };

  const validStock = Math.max(0, Math.floor(newStock));

  if (process.env.USE_DEMO_DATA === "true") {
    updatePreviewStock(productId, validStock);
    revalidateAll();
    return { ok: true, message: `Stock updated to ${validStock}.` };
  }

  try {
    await db.product.update({ where: { id: productId }, data: { stock: validStock } });
    revalidateAll();
    return { ok: true, message: `Stock updated to ${validStock}.` };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Could not update stock." };
  }
}

export async function toggleProductFeatured(productId: string): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Your session has expired." };

  if (process.env.USE_DEMO_DATA === "true") {
    togglePreviewFeatured(productId);
    revalidateAll();
    return { ok: true, message: "Featured status updated." };
  }

  try {
    const current = await db.product.findUnique({ where: { id: productId }, select: { featured: true } });
    if (!current) return { ok: false, message: "Product not found." };
    await db.product.update({ where: { id: productId }, data: { featured: !current.featured } });
    revalidateAll();
    return { ok: true, message: "Featured status updated." };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Could not toggle featured state." };
  }
}

export async function toggleProductActive(productId: string): Promise<ProductActionResult> {
  const session = await getAdminSession();
  if (!session) return { ok: false, message: "Your session has expired." };

  if (process.env.USE_DEMO_DATA === "true") {
    togglePreviewActive(productId);
    revalidateAll();
    return { ok: true, message: "Active status updated." };
  }

  try {
    const current = await db.product.findUnique({ where: { id: productId }, select: { active: true } });
    if (!current) return { ok: false, message: "Product not found." };
    await db.product.update({ where: { id: productId }, data: { active: !current.active } });
    revalidateAll();
    return { ok: true, message: "Active status updated." };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Could not toggle active state." };
  }
}
