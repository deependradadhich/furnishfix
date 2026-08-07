import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  FolderKanban,
  ListChecks,
  FileText,
  Settings,
  SwatchBook,
  Armchair,
  Building2,
  ClipboardList,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const WORKSPACE_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Tasks", href: "/tasks", icon: ListChecks },
  { label: "Materials", href: "/materials", icon: SwatchBook },
  { label: "Furniture", href: "/furniture", icon: Armchair },
  { label: "Vendors", href: "/vendors", icon: Building2 },
  { label: "Files", href: "/files", icon: FileText },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const PLATFORM_NAV: NavItem[] = [
  { label: "Dashboard", href: "/super-admin", icon: LayoutDashboard },
  { label: "Companies", href: "/super-admin/companies", icon: Building2 },
  { label: "Demo Requests", href: "/super-admin/demo-requests", icon: ClipboardList },
];
