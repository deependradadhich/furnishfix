import type { PermissionKey } from "@/lib/authorization/permissions";

export type ProjectVisibility = "ALL_PROJECTS" | "ASSIGNED_PROJECTS";

export interface CompanyRoleDefinition {
  key: string;
  name: string;
  description: string;
  bypassAllChecks: boolean;
  projectVisibility: ProjectVisibility;
  permissions: PermissionKey[];
}

export interface ProjectRoleDefinition {
  key: string;
  name: string;
  description: string;
  permissions: PermissionKey[];
}

const ALL_PERMISSION_KEYS: PermissionKey[] = [
  "project.view",
  "project.create",
  "project.update",
  "project.delete",
  "project.manageTeam",
  "room.view",
  "room.create",
  "room.update",
  "room.delete",
  "task.view",
  "task.create",
  "task.update",
  "task.assign",
  "task.complete",
  "task.delete",
  "timeline.view",
  "timeline.edit",
  "design.view",
  "design.edit",
  "design.approve",
  "boq.view",
  "boq.edit",
  "material.view",
  "material.edit",
  "vendor.view",
  "vendor.manage",
  "payment.view",
  "payment.manage",
  "document.view",
  "document.upload",
  "document.delete",
  "photo.view",
  "photo.upload",
  "meeting.view",
  "meeting.manage",
  "chat.view",
  "chat.send",
  "report.view",
  "report.export",
  "employee.manage",
  "company.manage",
  "settings.manage",
  "quotation.view",
  "quotation.create",
  "quotation.update",
  "quotation.send",
  "quotation.delete",
  "approval.view",
  "approval.create",
  "approval.decide",
];

/**
 * Default Company Roles, seeded per-organization (isSystem=true) via
 * bootstrapDefaultRoles(). The Owner also carries `bypassAllChecks: true` as a
 * hard invariant — "Owner has unrestricted access to everything" holds even if
 * a new permission is added later and this list isn't updated.
 */
export const COMPANY_ROLE_DEFINITIONS: CompanyRoleDefinition[] = [
  {
    key: "OWNER",
    name: "Owner",
    description: "Full, unrestricted access to everything in the company.",
    bypassAllChecks: true,
    projectVisibility: "ALL_PROJECTS",
    permissions: ALL_PERMISSION_KEYS,
  },
  {
    key: "OPERATIONS_HEAD",
    name: "Operations Head",
    description: "Oversees all projects, resourcing, and reporting company-wide.",
    bypassAllChecks: false,
    projectVisibility: "ALL_PROJECTS",
    permissions: [
      "project.view",
      "project.create",
      "project.update",
      "project.manageTeam",
      "room.view",
      "timeline.view",
      "report.view",
      "report.export",
      "quotation.view",
    ],
  },
  {
    key: "DESIGN_HEAD",
    name: "Design Head",
    description: "Owns design teams, reviews, and approvals.",
    bypassAllChecks: false,
    projectVisibility: "ASSIGNED_PROJECTS",
    permissions: [
      "design.view",
      "design.edit",
      "design.approve",
      "material.view",
      "boq.view",
      "approval.view",
      "approval.decide",
    ],
  },
  {
    key: "FINANCE_HEAD",
    name: "Finance Head",
    description: "Owns payments, invoices, and financial reporting.",
    bypassAllChecks: false,
    projectVisibility: "ASSIGNED_PROJECTS",
    permissions: [
      "payment.view",
      "payment.manage",
      "report.view",
      "report.export",
      "document.view",
      "quotation.view",
    ],
  },
  {
    key: "PROCUREMENT_HEAD",
    name: "Procurement Head",
    description: "Owns vendors, purchase orders, and inventory.",
    bypassAllChecks: false,
    projectVisibility: "ASSIGNED_PROJECTS",
    permissions: ["vendor.view", "vendor.manage", "material.view", "material.edit", "report.view"],
  },
  {
    key: "HR_ADMIN",
    name: "HR/Admin",
    description: "Manages employees, invitations, and company settings.",
    bypassAllChecks: false,
    projectVisibility: "ASSIGNED_PROJECTS",
    permissions: ["employee.manage", "settings.manage", "report.view"],
  },
  {
    key: "EMPLOYEE",
    name: "Employee",
    description: "Baseline staff member — capability comes from project role assignments.",
    bypassAllChecks: false,
    projectVisibility: "ASSIGNED_PROJECTS",
    permissions: [],
  },
];

/**
 * Default Project Roles, seeded per-organization (isSystem=true). A user gets
 * one of these per project via ProjectMember — Vendor/Customer never get a
 * CompanyRole, only whatever their ProjectRole grants on that one project.
 */
export const PROJECT_ROLE_DEFINITIONS: ProjectRoleDefinition[] = [
  {
    key: "PROJECT_MANAGER",
    name: "Project Manager",
    description: "Runs the project day to day: tasks, timeline, team, files.",
    permissions: [
      "project.view",
      "project.update",
      "project.manageTeam",
      "room.view",
      "room.update",
      "task.view",
      "task.create",
      "task.update",
      "task.assign",
      "task.complete",
      "timeline.view",
      "timeline.edit",
      "document.view",
      "document.upload",
      "boq.view",
      "design.view",
      "quotation.view",
      "quotation.create",
      "quotation.update",
      "quotation.send",
      "approval.view",
      "approval.create",
      "approval.decide",
      "meeting.view",
      "meeting.manage",
      "chat.view",
      "chat.send",
    ],
  },
  {
    key: "DESIGNER",
    name: "Designer",
    description: "Uploads designs, drawings, and material selections.",
    permissions: [
      "design.view",
      "design.edit",
      "material.view",
      "material.edit",
      "boq.view",
      "boq.edit",
      "room.view",
      "room.update",
      "task.view",
      "task.complete",
      "document.upload",
      "meeting.view",
      "chat.view",
      "chat.send",
    ],
  },
  {
    key: "SITE_SUPERVISOR",
    name: "Site Supervisor",
    description: "Logs daily site updates, photos, measurements, and issues.",
    permissions: [
      "task.view",
      "task.update",
      "task.complete",
      "photo.view",
      "photo.upload",
      "document.upload",
      "timeline.view",
      "meeting.view",
      "chat.view",
      "chat.send",
    ],
  },
  {
    key: "PROCUREMENT_EXECUTIVE",
    name: "Procurement Executive",
    description: "Manages purchase orders, vendors, and material tracking.",
    permissions: ["vendor.view", "vendor.manage", "material.view", "document.upload", "chat.view", "chat.send"],
  },
  {
    key: "ACCOUNTANT",
    name: "Accountant",
    description: "Manages client and vendor payments, invoices, and budget.",
    permissions: [
      "payment.view",
      "payment.manage",
      "document.view",
      "report.view",
      "quotation.view",
      "quotation.send",
      "approval.view",
      "chat.view",
      "chat.send",
    ],
  },
  {
    key: "VENDOR",
    name: "Vendor",
    description: "External vendor contact — sees only their own assigned work.",
    permissions: ["document.view", "document.upload"],
  },
  {
    key: "CUSTOMER",
    name: "Customer",
    description: "External client contact — read-only visibility into their project.",
    permissions: [
      "timeline.view",
      "photo.view",
      "document.view",
      "payment.view",
      "chat.view",
      "chat.send",
      "quotation.view",
      "approval.view",
      "meeting.view",
    ],
  },
];
