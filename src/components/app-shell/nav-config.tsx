import {
  LayoutDashboard,
  Users,
  FileText,
  Video,
  Phone,
  GitBranch,
  GraduationCap,
  Megaphone,
  Wallet,
  BarChart3,
  Zap,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import type { ModuleKey } from "@/lib/permissions";

export type NavItem = {
  key: ModuleKey;
  label: string;
  href: string;
  icon: LucideIcon;
};

export const NAV_ITEMS: NavItem[] = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { key: "leads", label: "Leads CRM", href: "/leads", icon: Users },
  { key: "forms", label: "Form Builder", href: "/forms", icon: FileText },
  { key: "webinars", label: "Webinars", href: "/webinars", icon: Video },
  { key: "calling", label: "Calling", href: "/calling", icon: Phone },
  { key: "pipeline", label: "Sales Pipeline", href: "/pipeline", icon: GitBranch },
  { key: "batches", label: "Batches", href: "/batches", icon: GraduationCap },
  { key: "marketing", label: "Marketing", href: "/marketing", icon: Megaphone },
  { key: "revenue", label: "Revenue", href: "/revenue", icon: Wallet },
  { key: "reports", label: "Reports", href: "/reports", icon: BarChart3 },
  { key: "automation", label: "Automation", href: "/automation", icon: Zap },
  { key: "team", label: "Team & Roles", href: "/team", icon: UsersRound },
];
