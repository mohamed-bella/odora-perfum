-- Bring databases created with the historical product category column in line
-- with the current Prisma model. Keep legacy migration files immutable.
ALTER TABLE "Product" DROP COLUMN IF EXISTS "category";
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "subtitle" TEXT;

DROP INDEX IF EXISTS "Product_category_idx";
