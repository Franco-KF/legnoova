import {
  CreditCard,
  LayoutDashboard,
  Mail,
  Users,
  type LucideIcon,
} from "lucide-react";
import { adminPath } from "@/lib/admin/paths";

export type AdminNavGroup = "Workspace" | "Revenue" | "Growth";

export type AdminNavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  group: AdminNavGroup;
  exact?: boolean;
};

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  "Workspace",
  "Revenue",
  "Growth",
];

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    href: adminPath(),
    label: "Overview",
    description: "Revenue, signups and account health",
    icon: LayoutDashboard,
    group: "Workspace",
    exact: true,
  },
  {
    href: adminPath("/users"),
    label: "Users",
    description: "Search, review and manage customers",
    icon: Users,
    group: "Workspace",
  },
  {
    href: adminPath("/payments"),
    label: "Billing",
    description: "Subscriptions, payments and saved methods",
    icon: CreditCard,
    group: "Revenue",
  },
  {
    href: adminPath("/emails"),
    label: "Email center",
    description: "Campaigns and lifecycle messages",
    icon: Mail,
    group: "Growth",
  },
];

export function isAdminNavItemActive(
  item: AdminNavItem,
  pathname: string
): boolean {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href);
}
