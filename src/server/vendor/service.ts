import { prisma } from "@/server/db/client";

export async function getVendors(organizationId: string) {
  return prisma.vendor.findMany({
    where: { organizationId },
    orderBy: { name: "asc" },
  });
}

export async function getVendorById(organizationId: string, vendorId: string) {
  return prisma.vendor.findFirst({ where: { id: vendorId, organizationId } });
}

export interface VendorInput {
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  category?: string;
  notes?: string;
}

export async function createVendor(organizationId: string, data: VendorInput) {
  return prisma.vendor.create({
    data: {
      organizationId,
      name: data.name,
      contactName: data.contactName || null,
      email: data.email || null,
      phone: data.phone || null,
      category: data.category || null,
      notes: data.notes || null,
    },
  });
}

export async function updateVendor(organizationId: string, vendorId: string, data: Partial<VendorInput>) {
  await prisma.vendor.findFirstOrThrow({ where: { id: vendorId, organizationId } });
  return prisma.vendor.update({ where: { id: vendorId }, data });
}

export async function deleteVendor(organizationId: string, vendorId: string) {
  await prisma.vendor.findFirstOrThrow({ where: { id: vendorId, organizationId } });
  return prisma.vendor.delete({ where: { id: vendorId } });
}
