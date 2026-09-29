ALTER TABLE "Product"
  ADD COLUMN "brand" TEXT,
  ADD COLUMN "sourceProductId" TEXT,
  ADD COLUMN "sourceUrl" TEXT,
  ADD COLUMN "categories" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "sourceTags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "sourceImages" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "variants" JSONB NOT NULL DEFAULT '[]'::JSONB;

CREATE UNIQUE INDEX "Product_sourceProductId_key" ON "Product"("sourceProductId");
