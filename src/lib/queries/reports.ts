import { prisma } from "@/lib/prisma";

export async function getReportBySource(organizationId: string) {
  const leads = await prisma.lead.findMany({
    where: { organizationId },
    select: { source: true, status: true, payments: { select: { amount: true } } },
  });

  const map = new Map<string, { leads: number; sales: number; revenue: number }>();
  for (const l of leads) {
    const key = l.source ?? "Unknown";
    const entry = map.get(key) ?? { leads: 0, sales: 0, revenue: 0 };
    entry.leads++;
    entry.sales += l.payments.length;
    entry.revenue += l.payments.reduce((s, p) => s + Number(p.amount), 0);
    map.set(key, entry);
  }
  return Array.from(map.entries()).map(([source, v]) => ({ source, ...v }));
}

export async function getReportByCaller(organizationId: string) {
  const users = await prisma.user.findMany({
    where: { organizationId, role: { in: ["CALLER", "COUNSELLOR", "SALES_MANAGER"] } },
    select: {
      id: true,
      name: true,
      role: true,
      callsMade: { select: { outcome: true } },
      assignedLeads: { select: { status: true } },
    },
  });

  return users.map((u) => ({
    name: u.name,
    role: u.role,
    totalCalls: u.callsMade.length,
    purchased: u.callsMade.filter((c) => c.outcome === "PURCHASED").length,
    assignedLeads: u.assignedLeads.length,
    converted: u.assignedLeads.filter((l) => ["L1_PURCHASED", "L2_PURCHASED", "HIGH_TICKET"].includes(l.status)).length,
  }));
}

export async function getReportByWebinar(organizationId: string) {
  const webinars = await prisma.webinar.findMany({
    where: { organizationId },
    select: {
      name: true,
      date: true,
      registrations: { select: { attended: true, lead: { select: { payments: { select: { amount: true } } } } } },
    },
    orderBy: { date: "desc" },
  });

  return webinars.map((w) => ({
    name: w.name,
    date: w.date,
    registrations: w.registrations.length,
    attended: w.registrations.filter((r) => r.attended).length,
    revenue: w.registrations.reduce((s, r) => s + r.lead.payments.reduce((s2, p) => s2 + Number(p.amount), 0), 0),
  }));
}

export async function getReportByBatch(organizationId: string) {
  const batches = await prisma.batch.findMany({
    where: { organizationId },
    select: {
      name: true,
      course: { select: { tier: true } },
      students: { select: { progressPercent: true, completed: true } },
    },
  });

  return batches.map((b) => ({
    name: b.name,
    tier: b.course?.tier ?? "—",
    students: b.students.length,
    completed: b.students.filter((s) => s.completed).length,
    avgProgress:
      b.students.length > 0 ? b.students.reduce((s, st) => s + st.progressPercent, 0) / b.students.length : 0,
  }));
}
