import { prisma } from "@/server/db/client";

const materialInclude = {
  attachments: { take: 1, orderBy: { createdAt: "asc" as const } },
} as const;

function serialize<T extends { unitCost: { toString(): string } | null }>(material: T) {
  return { ...material, unitCost: material.unitCost ? Number(material.unitCost) : null };
}

export async function getMaterials(organizationId: string) {
  const materials = await prisma.material.findMany({
    where: { organizationId },
    include: materialInclude,
    orderBy: { name: "asc" },
  });
  return materials.map(serialize);
}

export async function getMaterialById(organizationId: string, materialId: string) {
  const material = await prisma.material.findFirst({
    where: { id: materialId, organizationId },
    include: materialInclude,
  });
  return material ? serialize(material) : null;
}

export interface MaterialInput {
  name: string;
  category?: string;
  unitCost?: number;
  unit?: string;
  vendorName?: string;
  notes?: string;
}

export async function createMaterial(organizationId: string, data: MaterialInput) {
  return prisma.material.create({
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

export async function updateMaterial(organizationId: string, materialId: string, data: Partial<MaterialInput>) {
  await prisma.material.findFirstOrThrow({ where: { id: materialId, organizationId } });
  return prisma.material.update({ where: { id: materialId }, data });
}

export async function deleteMaterial(organizationId: string, materialId: string) {
  await prisma.material.findFirstOrThrow({ where: { id: materialId, organizationId } });
  return prisma.material.delete({ where: { id: materialId } });
}
