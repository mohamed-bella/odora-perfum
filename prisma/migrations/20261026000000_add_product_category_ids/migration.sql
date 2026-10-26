-- Keep the legacy primary category while allowing every product to belong to
-- multiple storefront collections.
ALTER TABLE "Product"
  ADD COLUMN IF NOT EXISTS "categoryIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

-- Existing products retain their primary category as their first selection.
UPDATE "Product"
SET "categoryIds" = ARRAY["categoryId"]
WHERE "categoryId" IS NOT NULL
  AND cardinality("categoryIds") = 0;

CREATE INDEX IF NOT EXISTS "Product_categoryIds_idx"
  ON "Product" USING GIN ("categoryIds");
