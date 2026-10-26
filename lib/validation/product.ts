import { z } from "zod";



export const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Le nom du parfum est requis"),
  slug: z.string().trim().optional(),
  subtitle: z.string().trim().max(160).nullable().optional(),
  description: z.string().min(1, "La description est requise"),
  price: z.preprocess((v) => Number(v), z.number().positive("Le prix doit être positif")),
  compareAtPrice: z.preprocess((v) => (v === "" || v === null || v === undefined ? null : Number(v)), z.number().positive().nullable()),
  stock: z.preprocess((v) => Number(v), z.number().int().min(0, "Le stock ne peut pas être négatif")),
  categoryId: z.string().nullable().optional(),
  categoryIds: z.array(z.string().trim().min(1)).max(12, "Sélectionnez au maximum 12 catégories.").default([]),
  size: z.string().trim().min(1, "La contenance est requise"),
  images: z.array(z.string()).default([]),
  topNotes: z.array(z.string()).optional().default([]),
  heartNotes: z.array(z.string()).optional().default([]),
  baseNotes: z.array(z.string()).optional().default([]),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
});

export type ProductInput = z.infer<typeof productSchema>;
