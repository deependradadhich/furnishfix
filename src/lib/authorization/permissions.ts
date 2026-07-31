/**
 * Canonical permission catalog. This is the one place the app defines what a
 * permission key means — `Permission` rows in the DB are seeded from this list
 * (see server/authorization/service.ts), and every `requireCompanyPermission`/
 * `requireProjectPermission` call in the app references a key from here.
 *
 * All modules below are wired into actual enforcement. `employee.*`/
 * `company.*`/`settings.*` are company-level only (Settings pages); every
 * other module has a corresponding project-scoped feature.
 */

export interface PermissionDefinition {
  key: string;
  module: string;
  action: string;
  description: string;
}

function perms(module: string, actions: Record<string, string>): PermissionDefinition[] {
  return Object.entries(actions).map(([action, description]) => ({
    key: `${module}.${action}`,
    module,
    action,
    description,
  }));
}

export const PERMISSION_CATALOG: PermissionDefinition[] = [
  ...perms("project", {
    view: "View project details",
    create: "Create new projects",
    update: "Edit project details and stage",
    delete: "Delete projects",
    manageTeam: "Add, remove, or reassign project team members",
  }),
  ...perms("room", {
    view: "View rooms",
    create: "Add rooms to a project",
    update: "Edit room details, stage, and progress",
    delete: "Delete rooms",
  }),
  ...perms("task", {
    view: "View tasks",
    create: "Create tasks",
    update: "Edit task details",
    assign: "Assign tasks to team members",
    complete: "Mark tasks complete",
    delete: "Delete tasks",
  }),
  ...perms("timeline", {
    view: "View project timeline",
    edit: "Edit project timeline",
  }),
  ...perms("design", {
    view: "View designs and drawings",
    edit: "Upload and update designs and drawings",
    approve: "Approve design submissions",
  }),
  ...perms("boq", {
    view: "View bill of quantities",
    edit: "Edit bill of quantities",
  }),
  ...perms("material", {
    view: "View material selections",
    edit: "Edit material selections",
  }),
  ...perms("vendor", {
    view: "View vendors",
    manage: "Manage vendors and purchase orders",
  }),
  ...perms("payment", {
    view: "View payments and invoices",
    manage: "Manage payments and invoices",
  }),
  ...perms("document", {
    view: "View documents",
    upload: "Upload documents",
    delete: "Delete documents",
  }),
  ...perms("photo", {
    view: "View site photos",
    upload: "Upload site photos",
  }),
  ...perms("meeting", {
    view: "View meetings",
    manage: "Schedule and manage meetings",
  }),
  ...perms("chat", {
    view: "View chat",
    send: "Send chat messages",
  }),
  ...perms("report", {
    view: "View reports",
    export: "Export reports",
  }),
  ...perms("quotation", {
    view: "View quotations",
    create: "Create quotations",
    update: "Edit quotations and line items",
    send: "Send quotations to the client",
    delete: "Delete quotations",
  }),
  ...perms("approval", {
    view: "View approval requests",
    create: "Request an approval",
    decide: "Record an approval decision (approve/reject) on the client's behalf",
  }),
  ...perms("employee", {
    manage: "Manage employees and invitations",
  }),
  ...perms("company", {
    manage: "Manage company-wide settings",
  }),
  ...perms("settings", {
    manage: "Manage workspace settings",
  }),
];

export type PermissionKey = (typeof PERMISSION_CATALOG)[number]["key"];
