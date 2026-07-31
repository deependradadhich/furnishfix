import { prisma } from "@/server/db/client";

const furnitureInclude = {
  attachments: { take: 1, orderBy: { createdAt: "asc" as const } },
} as const;

function serialize<T extends { unitCost: { toString(): string } | null }>(item: T) {
  return { ...item, unitCost: item.unitCost ? Number(item.unitCost) : null };
}

export async function getFurnitureList(organizationId: string) {
  const furniture = await prisma.furniture.findMany({
    where: { organizationId },
    include: furnitureInclude,
    orderBy: { name: "asc" },
  });
  return furniture.map(serialize);
}

export async function getFurnitureById(organizationId: string, furnitureId: string) {
  const furniture = await prisma.furniture.findFirst({
    where: { id: furnitureId, organizationId },
    include: furnitureInclude,
  });
  return furniture ? serialize(furniture) : null;
}

export interface FurnitureInput {
  name: string;
  category?: string;
  unitCost?: number;
  unit?: string;
  vendorName?: string;
  notes?: string;
}

export async function createFurniture(organizationId: string, data: FurnitureInput) {
  return prisma.furniture.create({
    data: {
      organizationId,
      name: data.name,
      category: data.category || null,
      unitCost: data.unitCost ?? null,
      unit: data.unit || null,
      vendorName: data.vendorName || null,
      notes: data.notes || null,
    },
  });
}

export async function updateFurniture(organizationId: string, furnitureId: string, data: Partial<FurnitureInput>) {
  await prisma.furniture.findFirstOrThrow({ where: { id: furnitureId, organizationId } });
  return prisma.furniture.update({ where: { id: furnitureId }, data });
}

export async function deleteFurniture(organizationId: string, furnitureId: string) {
  await prisma.furniture.findFirstOrThrow({ where: { id: furnitureId, organizationId } });
  return prisma.furniture.delete({ where: { id: furnitureId } });
}
