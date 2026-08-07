import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PERMISSION_CATALOG } from "../src/lib/authorization/permissions";
import { COMPANY_ROLE_DEFINITIONS, PROJECT_ROLE_DEFINITIONS } from "../src/lib/authorization/roles";
import { storage } from "../src/lib/storage";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const DEMO_PASSWORD = "password123";

// 1x1 transparent PNG — a real file on disk so seeded photo attachments render.
const PLACEHOLDER_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

async function seedPhoto(input: {
  organizationId: string;
  projectId: string;
  roomId: string;
  uploadedById: string;
  filename: string;
}) {
  const uploaded = await storage.upload({
    buffer: PLACEHOLDER_PNG,
    filename: input.filename,
    organizationId: input.organizationId,
    mimeType: "image/png",
  });
  return prisma.attachment.create({
    data: {
      organizationId: input.organizationId,
      projectId: input.projectId,
      roomId: input.roomId,
      uploadedById: input.uploadedById,
      kind: "photo",
      filename: input.filename,
      url: uploaded.url,
      size: uploaded.size,
      mimeType: "image/png",
    },
  });
}

async function createUser(data: { name: string; email: string }) {
  const password = await hashPassword(DEMO_PASSWORD);
  return prisma.user.create({
    data: {
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      emailVerified: true,
      accounts: {
        create: {
          id: crypto.randomUUID(),
          accountId: crypto.randomUUID(),
          providerId: "credential",
          password,
        },
      },
    },
  });
}

/** Mirrors server/authorization/service.ts#bootstrapDefaultRoles, using this script's own Prisma client. */
async function bootstrapRoles(organizationId: string) {
  await prisma.$transaction(
    PERMISSION_CATALOG.map((p) =>
      prisma.permission.upsert({
        where: { key: p.key },
        create: p,
        update: { module: p.module, action: p.action, description: p.description },
      }),
    ),
  );
  const allPermissions = await prisma.permission.findMany();
  const permissionIdByKey = new Map(allPermissions.map((p) => [p.key, p.id]));

  const companyRoleIds: Record<string, string> = {};
  for (const def of COMPANY_ROLE_DEFINITIONS) {
    const role = await prisma.companyRole.create({
      data: {
        organizationId,
        key: def.key,
        name: def.name,
        description: def.description,
        isSystem: true,
        bypassAllChecks: def.bypassAllChecks,
        projectVisibility: def.projectVisibility,
        permissions: {
          create: def.permissions
            .map((key) => permissionIdByKey.get(key))
            .filter((id): id is string => !!id)
            .map((permissionId) => ({ permissionId })),
        },
      },
    });
    companyRoleIds[def.key] = role.id;
  }

  const projectRoleIds: Record<string, string> = {};
  for (const def of PROJECT_ROLE_DEFINITIONS) {
    const role = await prisma.projectRole.create({
      data: {
        organizationId,
        key: def.key,
        name: def.name,
        description: def.description,
        isSystem: true,
        permissions: {
          create: def.permissions
            .map((key) => permissionIdByKey.get(key))
            .filter((id): id is string => !!id)
            .map((permissionId) => ({ permissionId })),
        },
      },
    });
    projectRoleIds[def.key] = role.id;
  }

  return { companyRoleIds, projectRoleIds };
}

async function main() {
  console.log("Seeding FurnishFix demo data…");

  await prisma.demoRequest.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const priya = await createUser({ name: "Priya Kapoor", email: "priya@furnishfix.dev" });
  const karan = await createUser({ name: "Karan Mehta", email: "karan@furnishfix.dev" });
  const ananya = await createUser({ name: "Ananya Iyer", email: "ananya@furnishfix.dev" });
  const rohan = await createUser({ name: "Rohan Desai", email: "rohan@furnishfix.dev" });

  // External contacts — Client Portal personas. Deliberately NO OrganizationMember
  // row for either: they only ever get a ProjectMember, exercising the portal's
  // OrganizationMember-free auth path exactly as a real invited contact would.
  const rahul = await createUser({ name: "Rahul Sharma", email: "rahul.sharma@example.com" });
  const rajesh = await createUser({ name: "Rajesh Shah", email: "rajesh@rajmarbleworks.example.com" });

  // FurnishFix platform operator — deliberately never gets an OrganizationMember
  // or ProjectMember row, exercising the PlatformAdmin-only /super-admin guard
  // path exactly as a real platform operator account would.
  const admin = await createUser({ name: "FurnishFix Admin", email: "admin@furnishfix.dev" });
  await prisma.platformAdmin.create({ data: { userId: admin.id } });

  const org = await prisma.organization.create({
    data: { name: "Sharma & Co. Interiors", slug: "sharma-co-interiors" },
  });

  const { companyRoleIds, projectRoleIds } = await bootstrapRoles(org.id);

  await prisma.organizationMember.createMany({
    data: [
      { organizationId: org.id, userId: priya.id, companyRoleId: companyRoleIds.OWNER },
      { organizationId: org.id, userId: karan.id, companyRoleId: companyRoleIds.EMPLOYEE },
      { organizationId: org.id, userId: ananya.id, companyRoleId: companyRoleIds.EMPLOYEE },
      { organizationId: org.id, userId: rohan.id, companyRoleId: companyRoleIds.EMPLOYEE },
    ],
  });

  // --- Sharma Residence ---------------------------------------------------
  const sharmaResidence = await prisma.project.create({
    data: {
      organizationId: org.id,
      createdById: priya.id,
      name: "Sharma Residence",
      clientName: "Rahul & Priya Sharma",
      clientEmail: "rahul.sharma@example.com",
      location: "Bandra Kurla Complex, Mumbai",
      budget: 4500000,
      stage: "EXECUTION",
    },
  });

  await prisma.projectMember.createMany({
    data: [
      { projectId: sharmaResidence.id, userId: karan.id, projectRoleId: projectRoleIds.PROJECT_MANAGER, invitedById: priya.id },
      { projectId: sharmaResidence.id, userId: ananya.id, projectRoleId: projectRoleIds.DESIGNER, invitedById: priya.id },
      { projectId: sharmaResidence.id, userId: rohan.id, projectRoleId: projectRoleIds.SITE_SUPERVISOR, invitedById: priya.id },
      { projectId: sharmaResidence.id, userId: rahul.id, projectRoleId: projectRoleIds.CUSTOMER, invitedById: karan.id },
      { projectId: sharmaResidence.id, userId: rajesh.id, projectRoleId: projectRoleIds.VENDOR, invitedById: karan.id },
    ],
  });

  const [masterBedroom, livingRoom, , masterBathroom] = await Promise.all([
    prisma.room.create({
      data: { projectId: sharmaResidence.id, name: "Master Bedroom", designerId: priya.id, stage: "FINISHING", progress: 95 },
    }),
    prisma.room.create({
      data: { projectId: sharmaResidence.id, name: "Living Room", designerId: karan.id, stage: "EXECUTION", progress: 72 },
    }),
    prisma.room.create({
      data: { projectId: sharmaResidence.id, name: "Kitchen", designerId: priya.id, stage: "EXECUTION", progress: 58 },
    }),
    prisma.room.create({
      data: { projectId: sharmaResidence.id, name: "Master Bathroom", designerId: rohan.id, stage: "EXECUTION", progress: 40 },
    }),
    prisma.room.create({
      data: { projectId: sharmaResidence.id, name: "Guest Bedroom", designerId: ananya.id, stage: "DESIGN", progress: 15 },
    }),
    prisma.room.create({
      data: { projectId: sharmaResidence.id, name: "Balcony", designerId: ananya.id, stage: "DESIGN", progress: 0 },
    }),
  ]);

  const marbleTask = await prisma.task.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      roomId: masterBathroom.id,
      title: "Finalize marble selection for Master Bathroom",
      priority: "MEDIUM",
      status: "TODO",
      assigneeId: priya.id,
      createdById: karan.id,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.task.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      roomId: masterBedroom.id,
      title: "Fix false ceiling alignment in Bedroom 1",
      priority: "HIGH",
      status: "IN_PROGRESS",
      assigneeId: karan.id,
      createdById: priya.id,
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.task.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      title: "Submit revised quotation to client",
      priority: "HIGH",
      status: "IN_PROGRESS",
      assigneeId: ananya.id,
      createdById: priya.id,
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.task.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      roomId: livingRoom.id,
      title: "Install pendant lights in Living Room",
      priority: "LOW",
      status: "TODO",
      assigneeId: rohan.id,
      createdById: karan.id,
      dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
    },
  });

  const comment1 = await prisma.comment.create({
    data: {
      taskId: marbleTask.id,
      authorId: priya.id,
      body: "The marble tiles selected for the bathroom look excellent. Please proceed with placing the order. I've attached the final specification sheet.",
    },
  });
  await prisma.comment.create({
    data: {
      taskId: marbleTask.id,
      authorId: karan.id,
      parentId: comment1.id,
      body: "Order placed with Raj Marble Works. Delivery expected by 5 February. I'll update the task once it arrives on site.",
    },
  });
  await prisma.comment.create({
    data: {
      taskId: marbleTask.id,
      authorId: ananya.id,
      parentId: comment1.id,
      body: "Great! @Karan please also confirm the grout color with the client before installation. I'll create an approval request.",
    },
  });

  // --- Mehta Family Villa --------------------------------------------------
  const mehtaVilla = await prisma.project.create({
    data: {
      organizationId: org.id,
      createdById: karan.id,
      name: "Mehta Family Villa",
      clientName: "Suresh & Kavita Mehta",
      clientEmail: "suresh.mehta@example.com",
      location: "Juhu, Mumbai",
      budget: 6000000,
      stage: "DESIGN",
    },
  });

  await prisma.projectMember.createMany({
    data: [
      { projectId: mehtaVilla.id, userId: ananya.id, projectRoleId: projectRoleIds.PROJECT_MANAGER, invitedById: priya.id },
    ],
  });

  await Promise.all([
    prisma.room.create({
      data: { projectId: mehtaVilla.id, name: "Living Room", designerId: karan.id, stage: "DESIGN", progress: 45 },
    }),
    prisma.room.create({
      data: { projectId: mehtaVilla.id, name: "Dining Room", designerId: ananya.id, stage: "DESIGN", progress: 30 },
    }),
    prisma.room.create({
      data: { projectId: mehtaVilla.id, name: "Master Suite", designerId: karan.id, stage: "DESIGN", progress: 28 },
    }),
  ]);

  await prisma.task.create({
    data: {
      organizationId: org.id,
      projectId: mehtaVilla.id,
      title: "Present initial moodboard concepts to client",
      priority: "MEDIUM",
      status: "TODO",
      assigneeId: ananya.id,
      createdById: karan.id,
      dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
    },
  });

  // --- Patel Office Interiors -----------------------------------------------
  const patelOffice = await prisma.project.create({
    data: {
      organizationId: org.id,
      createdById: priya.id,
      name: "Patel Office Interiors",
      clientName: "Vishal Patel Enterprises",
      clientEmail: "vishal@patelenterprises.com",
      location: "Lower Parel, Mumbai",
      budget: 3200000,
      stage: "FINISHING",
    },
  });

  await prisma.projectMember.createMany({
    data: [
      { projectId: patelOffice.id, userId: rohan.id, projectRoleId: projectRoleIds.SITE_SUPERVISOR, invitedById: priya.id },
    ],
  });

  await Promise.all([
    prisma.room.create({
      data: { projectId: patelOffice.id, name: "Reception", designerId: rohan.id, stage: "FINISHING", progress: 96 },
    }),
    prisma.room.create({
      data: { projectId: patelOffice.id, name: "Conference Room", designerId: rohan.id, stage: "FINISHING", progress: 88 },
    }),
    prisma.room.create({
      data: { projectId: patelOffice.id, name: "Open Workspace", designerId: priya.id, stage: "FINISHING", progress: 90 },
    }),
  ]);

  await prisma.task.create({
    data: {
      organizationId: org.id,
      projectId: patelOffice.id,
      title: "Schedule final client walkthrough",
      priority: "HIGH",
      status: "TODO",
      assigneeId: priya.id,
      createdById: priya.id,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
  });

  // --- Materials & Furniture catalog ---------------------------------------
  const [carraraMarble] = await Promise.all([
    prisma.material.create({
      data: {
        organizationId: org.id,
        name: "Italian Carrara Marble",
        category: "Flooring",
        unitCost: 850,
        unit: "sq ft",
        vendorName: "Raj Marble Works",
      },
    }),
    prisma.material.create({
      data: {
        organizationId: org.id,
        name: "Oak Hardwood Flooring",
        category: "Flooring",
        unitCost: 420,
        unit: "sq ft",
        vendorName: "Timberline Interiors",
      },
    }),
    prisma.material.create({
      data: {
        organizationId: org.id,
        name: "Matte White Paint",
        category: "Paint",
        unitCost: 65,
        unit: "sq ft",
        vendorName: "Asian Paints",
      },
    }),
  ]);

  const [, kingBedFrame] = await Promise.all([
    prisma.furniture.create({
      data: {
        organizationId: org.id,
        name: "Modular Sectional Sofa",
        category: "Seating",
        unitCost: 145000,
        unit: "piece",
        vendorName: "Urban Ladder",
      },
    }),
    prisma.furniture.create({
      data: {
        organizationId: org.id,
        name: "King Size Bed Frame — Walnut",
        category: "Bedroom",
        unitCost: 98000,
        unit: "piece",
        vendorName: "Godrej Interio",
      },
    }),
  ]);

  // --- Moodboard on Sharma Residence's Master Bedroom -----------------------
  const masterBedroomMoodboard = await prisma.moodboard.create({
    data: {
      roomId: masterBedroom.id,
      name: "Mood Board — Master Bedroom",
      createdById: priya.id,
      colors: ["#4F46E5", "#EEF2FF", "#18181B", "#F5F5F4"],
    },
  });
  await prisma.moodboardMaterial.create({
    data: { moodboardId: masterBedroomMoodboard.id, materialId: carraraMarble.id, note: "Ensuite bathroom flooring" },
  });
  await prisma.moodboardFurniture.create({
    data: { moodboardId: masterBedroomMoodboard.id, furnitureId: kingBedFrame.id },
  });

  // --- Quotation on Sharma Residence -----------------------------------------
  const sharmaQuotation = await prisma.quotation.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      title: "Sharma Residence — Final Quotation v1",
      status: "SENT",
      createdById: karan.id,
      validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      notes: "50% advance on approval, balance on completion. Prices valid for 14 days.",
    },
  });
  await prisma.quotationLineItem.createMany({
    data: [
      {
        quotationId: sharmaQuotation.id,
        description: "Italian Carrara Marble — Master Bathroom flooring",
        category: "Flooring",
        quantity: 120,
        unitPrice: 850,
        sortOrder: 0,
      },
      {
        quotationId: sharmaQuotation.id,
        description: "King Size Bed Frame — Walnut",
        category: "Furniture",
        quantity: 1,
        unitPrice: 98000,
        sortOrder: 1,
      },
      {
        quotationId: sharmaQuotation.id,
        description: "Modular Sectional Sofa — Living Room",
        category: "Furniture",
        quantity: 1,
        unitPrice: 145000,
        sortOrder: 2,
      },
    ],
  });

  // --- Vendor, Purchase Order, Payments & Approval on Sharma Residence -------
  const rajMarbleWorks = await prisma.vendor.create({
    data: {
      organizationId: org.id,
      name: "Raj Marble Works",
      contactName: "Rajesh Shah",
      email: "orders@rajmarbleworks.example.com",
      phone: "+91 98200 11223",
      category: "Flooring & Stone",
    },
  });

  const marblePO = await prisma.purchaseOrder.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      vendorId: rajMarbleWorks.id,
      title: "Marble & Flooring Order #1",
      status: "CONFIRMED",
      createdById: karan.id,
    },
  });
  await prisma.purchaseOrderLineItem.create({
    data: {
      purchaseOrderId: marblePO.id,
      description: "Italian Carrara Marble — Master Bathroom flooring",
      quantity: 120,
      unitPrice: 850,
      sortOrder: 0,
    },
  });

  await prisma.payment.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      direction: "CLIENT",
      quotationId: sharmaQuotation.id,
      amount: 191500,
      status: "PAID",
      paidAt: new Date(),
      method: "Bank Transfer",
      notes: "50% advance on quotation approval",
      createdById: priya.id,
    },
  });
  await prisma.payment.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      direction: "VENDOR",
      purchaseOrderId: marblePO.id,
      amount: 102000,
      status: "PENDING",
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      method: "Bank Transfer",
      createdById: karan.id,
    },
  });

  await prisma.approval.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      quotationId: sharmaQuotation.id,
      title: "Sharma Residence — Final Quotation v1 Approval",
      description: "Client sign-off on the final quotation before procurement proceeds.",
      status: "PENDING",
      requestedById: karan.id,
    },
  });

  // --- BOQ, Meeting, Chat & Site Photos on Sharma Residence -------------------
  const sharmaBoq = await prisma.boq.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      title: "Sharma Residence — Flooring & Fittings BOQ",
      status: "DRAFT",
      createdById: ananya.id,
      notes: "Quantities based on site measurements taken 20 Jul.",
    },
  });
  await prisma.boqLineItem.createMany({
    data: [
      {
        boqId: sharmaBoq.id,
        description: "Italian Carrara Marble — Master Bathroom flooring",
        category: "Flooring",
        quantity: 120,
        unit: "sq ft",
        unitCost: 850,
        sortOrder: 0,
      },
      {
        boqId: sharmaBoq.id,
        description: "Matte White Paint — Living Room walls & ceiling",
        category: "Paint",
        quantity: 480,
        unit: "sq ft",
        unitCost: 65,
        sortOrder: 1,
      },
    ],
  });

  await prisma.meeting.create({
    data: {
      organizationId: org.id,
      projectId: sharmaResidence.id,
      title: "Client Walkthrough — Master Bedroom & Bathroom",
      description: "Walk the client through the finished master suite ahead of handover.",
      scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      location: "Site — Bandra Kurla Complex",
      createdById: karan.id,
    },
  });

  await prisma.comment.create({
    data: {
      projectId: sharmaResidence.id,
      authorId: priya.id,
      body: "Team, the client walkthrough is confirmed for this week. Please have the master suite fully staged by then.",
    },
  });
  await prisma.comment.create({
    data: {
      projectId: sharmaResidence.id,
      authorId: karan.id,
      body: "On it — marble delivery lands Wednesday, we'll have the bathroom finished before the walkthrough.",
    },
  });
  await prisma.comment.create({
    data: {
      projectId: sharmaResidence.id,
      authorId: rohan.id,
      body: "Living room pendant lights are up. Uploaded photos to the Photos tab.",
    },
  });

  await seedPhoto({
    organizationId: org.id,
    projectId: sharmaResidence.id,
    roomId: livingRoom.id,
    uploadedById: rohan.id,
    filename: "living-room-progress.png",
  });
  await seedPhoto({
    organizationId: org.id,
    projectId: sharmaResidence.id,
    roomId: masterBedroom.id,
    uploadedById: rohan.id,
    filename: "master-bedroom-ceiling.png",
  });

  console.log("Seed complete.");
  console.log("Demo accounts (password: %s):", DEMO_PASSWORD);
  console.log("  - priya@furnishfix.dev   (Owner)");
  console.log("  - karan@furnishfix.dev   (Employee; Project Manager on Sharma Residence)");
  console.log("  - ananya@furnishfix.dev  (Employee; Designer on Sharma Residence, PM on Mehta Villa)");
  console.log("  - rohan@furnishfix.dev   (Employee; Site Supervisor on Sharma Residence & Patel Office)");
  console.log("  - rahul.sharma@example.com          (Customer on Sharma Residence — /portal)");
  console.log("  - rajesh@rajmarbleworks.example.com (Vendor on Sharma Residence — /portal)");
  console.log("  - admin@furnishfix.dev               (Platform Admin — /super-admin)");

  // --- Demo requests — pre-tenant sales leads for the Super Admin Portal ----
  await prisma.demoRequest.createMany({
    data: [
      {
        companyName: "Nair Interior Concepts",
        contactName: "Meera Nair",
        email: "meera@nairinteriors.example.com",
        phone: "+91 98450 22110",
        city: "Kochi",
        state: "Kerala",
        companySize: 8,
        activeProjectsApprox: 5,
        preferredDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        preferredTime: "11:00 AM",
        notes: "Looking to replace spreadsheets for project tracking across two offices.",
        status: "PENDING",
      },
      {
        companyName: "Bhatt & Sons Design Studio",
        contactName: "Aryan Bhatt",
        email: "aryan@bhattdesigns.example.com",
        phone: "+91 99870 44521",
        city: "Ahmedabad",
        state: "Gujarat",
        companySize: 15,
        activeProjectsApprox: 12,
        preferredDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        preferredTime: "3:30 PM",
        notes: "Interested in vendor and purchase order management specifically.",
        status: "PENDING",
      },
      {
        companyName: "Chatterjee Living Spaces",
        contactName: "Ritika Chatterjee",
        email: "ritika@chatterjeeliving.example.com",
        phone: "+91 98300 77654",
        city: "Kolkata",
        state: "West Bengal",
        companySize: 4,
        activeProjectsApprox: 3,
        preferredTime: "Morning",
        notes: "Small studio, mainly wants client-facing project updates.",
        status: "APPROVED",
      },
    ],
  });
  console.log("Seeded 3 demo requests (2 pending, 1 approved).");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
