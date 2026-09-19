import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Le nom de la catégorie est requis"),
  slug: z
    .string()
    .trim()
    .min(2, "Le slug est requis")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Utilisez des lettres minuscules, chiffres et tirets"),
  image: z.string().trim().nullable().optional(),
  sortOrder: z.preprocess((v) => (v === "" || v === undefined ? 0 : Number(v)), z.number().int().min(0)),
  active: z.boolean(),
});

export type CategoryInput = z.infer<typeof categorySchema>;
