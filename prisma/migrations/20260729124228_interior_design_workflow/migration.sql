-- CreateEnum
CREATE TYPE "QuotationStatus" AS ENUM ('DRAFT', 'SENT', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "attachment" ADD COLUMN     "furnitureId" TEXT,
ADD COLUMN     "materialId" TEXT,
ADD COLUMN     "moodboardId" TEXT;

-- CreateTable
CREATE TABLE "material" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "unitCost" DECIMAL(12,2),
    "unit" TEXT,
    "vendorName" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "material_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "furniture" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "unitCost" DECIMAL(12,2),
    "unit" TEXT,
    "vendorName" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "furniture_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "moodboard" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "colors" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "moodboard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "moodboard_material" (
    "id" TEXT NOT NULL,
    "moodboardId" TEXT NOT NULL,
    "materialId" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "moodboard_material_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "moodboard_furniture" (
    "id" TEXT NOT NULL,
    "moodboardId" TEXT NOT NULL,
    "furnitureId" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "moodboard_furniture_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotation" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "QuotationStatus" NOT NULL DEFAULT 'DRAFT',
    "validUntil" TIMESTAMP(3),
    "notes" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "quotation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotation_line_item" (
    "id" TEXT NOT NULL,
    "quotationId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT,
    "quantity" DECIMAL(10,2) NOT NULL,
    "unitPrice" DECIMAL(12,2) NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quotation_line_item_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "material_organizationId_idx" ON "material"("organizationId");

-- CreateIndex
CREATE INDEX "furniture_organizationId_idx" ON "furniture"("organizationId");

-- CreateIndex
CREATE INDEX "moodboard_roomId_idx" ON "moodboard"("roomId");

-- CreateIndex
CREATE UNIQUE INDEX "moodboard_material_moodboardId_materialId_key" ON "moodboard_material"("moodboardId", "materialId");

-- CreateIndex
CREATE UNIQUE INDEX "moodboard_furniture_moodboardId_furnitureId_key" ON "moodboard_furniture"("moodboardId", "furnitureId");

-- CreateIndex
CREATE INDEX "quotation_organizationId_idx" ON "quotation"("organizationId");

-- CreateIndex
CREATE INDEX "quotation_projectId_idx" ON "quotation"("projectId");

-- CreateIndex
CREATE INDEX "quotation_line_item_quotationId_idx" ON "quotation_line_item"("quotationId");

-- CreateIndex
CREATE INDEX "attachment_moodboardId_idx" ON "attachment"("moodboardId");

-- CreateIndex
CREATE INDEX "attachment_materialId_idx" ON "attachment"("materialId");

-- CreateIndex
CREATE INDEX "attachment_furnitureId_idx" ON "attachment"("furnitureId");

-- AddForeignKey
ALTER TABLE "attachment" ADD CONSTRAINT "attachment_moodboardId_fkey" FOREIGN KEY ("moodboardId") REFERENCES "moodboard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attachment" ADD CONSTRAINT "attachment_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "material"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attachment" ADD CONSTRAINT "attachment_furnitureId_fkey" FOREIGN KEY ("furnitureId") REFERENCES "furniture"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material" ADD CONSTRAINT "material_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "furniture" ADD CONSTRAINT "furniture_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moodboard" ADD CONSTRAINT "moodboard_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moodboard" ADD CONSTRAINT "moodboard_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moodboard_material" ADD CONSTRAINT "moodboard_material_moodboardId_fkey" FOREIGN KEY ("moodboardId") REFERENCES "moodboard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moodboard_material" ADD CONSTRAINT "moodboard_material_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "material"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moodboard_furniture" ADD CONSTRAINT "moodboard_furniture_moodboardId_fkey" FOREIGN KEY ("moodboardId") REFERENCES "moodboard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moodboard_furniture" ADD CONSTRAINT "moodboard_furniture_furnitureId_fkey" FOREIGN KEY ("furnitureId") REFERENCES "furniture"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation" ADD CONSTRAINT "quotation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation" ADD CONSTRAINT "quotation_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation" ADD CONSTRAINT "quotation_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotation_line_item" ADD CONSTRAINT "quotation_line_item_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
