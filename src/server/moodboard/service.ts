import { prisma } from "@/server/db/client";
import type { Prisma } from "@/generated/prisma/client";

const moodboardDetailInclude = {
  attachments: { orderBy: { createdAt: "desc" as const } },
  materials: { include: { material: true }, orderBy: { createdAt: "asc" as const } },
  furniture: { include: { furniture: true }, orderBy: { createdAt: "asc" as const } },
  createdBy: { select: { id: true, name: true, image: true } },
} as const;

type MoodboardWithDetail = Prisma.MoodboardGetPayload<{ include: typeof moodboardDetailInclude }>;

function serializeMoodboard(moodboard: MoodboardWithDetail) {
  return {
    ...moodboard,
    materials: moodboard.materials.map((m) => ({
      ...m,
      material: { ...m.material, unitCost: m.material.unitCost ? Number(m.material.unitCost) : null },
    })),
    furniture: moodboard.furniture.map((f) => ({
      ...f,
      furniture: { ...f.furniture, unitCost: f.furniture.unitCost ? Number(f.furniture.unitCost) : null },
    })),
  };
}

export async function getMoodboardsByRoom(roomId: string) {
  return prisma.moodboard.findMany({
    where: { roomId },
    include: {
      _count: { select: { attachments: true, materials: true, furniture: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

/** Full detail for every moodboard in a room — used to render the room page in one pass. */
export async function getMoodboardsByRoomWithDetails(organizationId: string, roomId: string) {
  const moodboards = await prisma.moodboard.findMany({
    where: { roomId, room: { project: { organizationId } } },
    include: moodboardDetailInclude,
    orderBy: { createdAt: "asc" },
  });
  return moodboards.map(serializeMoodboard);
}

/** organizationId is required to authorize access — moodboards only carry roomId directly. */
export async function getMoodboardById(organizationId: string, moodboardId: string) {
  const moodboard = await prisma.moodboard.findFirst({
    where: { id: moodboardId, room: { project: { organizationId } } },
    include: moodboardDetailInclude,
  });
  return moodboard ? serializeMoodboard(moodboard) : null;
}

export async function createMoodboard(organizationId: string, roomId: string, createdById: string, name: string) {
  await prisma.room.findFirstOrThrow({ where: { id: roomId, project: { organizationId } } });
  return prisma.moodboard.create({
    data: { roomId, createdById, name },
  });
}

export interface UpdateMoodboardInput {
  name?: string;
  colors?: string[];
}

export async function updateMoodboard(organizationId: string, moodboardId: string, data: UpdateMoodboardInput) {
  await prisma.moodboard.findFirstOrThrow({
    where: { id: moodboardId, room: { project: { organizationId } } },
  });
  return prisma.moodboard.update({ where: { id: moodboardId }, data });
}

export async function deleteMoodboard(organizationId: string, moodboardId: string) {
  await prisma.moodboard.findFirstOrThrow({
    where: { id: moodboardId, room: { project: { organizationId } } },
  });
  return prisma.moodboard.delete({ where: { id: moodboardId } });
}

export async function addMaterialToMoodboard(organizationId: string, moodboardId: string, materialId: string, note?: string) {
  await prisma.moodboard.findFirstOrThrow({
    where: { id: moodboardId, room: { project: { organizationId } } },
  });
  await prisma.material.findFirstOrThrow({ where: { id: materialId, organizationId } });
  return prisma.moodboardMaterial.upsert({
    where: { moodboardId_materialId: { moodboardId, materialId } },
    create: { moodboardId, materialId, note },
    update: { note },
  });
}

export async function removeMaterialFromMoodboard(organizationId: string, moodboardId: string, materialId: string) {
  await prisma.moodboard.findFirstOrThrow({
    where: { id: moodboardId, room: { project: { organizationId } } },
  });
  return prisma.moodboardMaterial.delete({
    where: { moodboardId_materialId: { moodboardId, materialId } },
  });
}

export async function addFurnitureToMoodboard(organizationId: string, moodboardId: string, furnitureId: string, note?: string) {
  await prisma.moodboard.findFirstOrThrow({
    where: { id: moodboardId, room: { project: { organizationId } } },
  });
  await prisma.furniture.findFirstOrThrow({ where: { id: furnitureId, organizationId } });
  return prisma.moodboardFurniture.upsert({
    where: { moodboardId_furnitureId: { moodboardId, furnitureId } },
    create: { moodboardId, furnitureId, note },
    update: { note },
  });
}

export async function removeFurnitureFromMoodboard(organizationId: string, moodboardId: string, furnitureId: string) {
  await prisma.moodboard.findFirstOrThrow({
    where: { id: moodboardId, room: { project: { organizationId } } },
  });
  return prisma.moodboardFurniture.delete({
    where: { moodboardId_furnitureId: { moodboardId, furnitureId } },
  });
}
