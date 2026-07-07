export type ModuleKey =
  | "dashboard"
  | "leads"
  | "forms"
  | "webinars"
  | "calling"
  | "pipeline"
  | "batches"
  | "marketing"
  | "revenue"
  | "reports"
  | "automation"
  | "team";

export const ALL_MODULES: ModuleKey[] = [
  "dashboard",
  "leads",
  "forms",
  "webinars",
  "calling",
  "pipeline",
  "batches",
  "marketing",
  "revenue",
  "reports",
  "automation",
  "team",
];

const ROLE_MODULES: Record<string, ModuleKey[]> = {
  SUPER_ADMIN: ALL_MODULES,
  COACH: ALL_MODULES,
  MARKETING_MANAGER: ["dashboard", "leads", "forms", "webinars", "marketing", "reports"],
  SALES_MANAGER: ["dashboard", "leads", "pipeline", "calling", "revenue", "reports", "team"],
  CALLER: ["dashboard", "leads", "calling"],
  COUNSELLOR: ["dashboard", "leads", "calling", "pipeline"],
  TRAINER: ["dashboard", "batches"],
  ACCOUNTANT: ["dashboard", "revenue", "reports"],
};

export function modulesForRole(role: string): ModuleKey[] {
  return ROLE_MODULES[role] ?? ["dashboard"];
}

export function canAccess(role: string, moduleKey: ModuleKey): boolean {
  return modulesForRole(role).includes(moduleKey);
}

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  COACH: "Coach",
  MARKETING_MANAGER: "Marketing Manager",
  SALES_MANAGER: "Sales Manager",
  CALLER: "Caller",
  COUNSELLOR: "Counsellor",
  TRAINER: "Trainer",
  ACCOUNTANT: "Accountant",
};
