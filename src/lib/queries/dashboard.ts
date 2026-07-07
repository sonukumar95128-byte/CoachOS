import { prisma } from "@/lib/prisma";
import { startOfDay, subDays } from "date-fns";

export async function getDashboardData(organizationId: string, days: number) {
  const from = subDays(startOfDay(new Date()), days);
  const today = startOfDay(new Date());

  const [
    totalLeads,
    newLeadsToday,
    registrations,
    attendedCount,
    registeredCount,
    payments,
    spends,
    expenses,
    leadsByDay,
    callers,
    statusGroups,
  ] = await Promise.all([
    prisma.lead.count({ where: { organizationId } }),
    prisma.lead.count({ where: { organizationId, createdAt: { gte: today } } }),
    prisma.webinarRegistration.count({
      where: { webinar: { organizationId }, createdAt: { gte: from } },
    }),
    prisma.webinarRegistration.count({
      where: { webinar: { organizationId }, createdAt: { gte: from }, attended: true },
    }),
    prisma.webinarRegistration.count({
      where: { webinar: { organizationId }, createdAt: { gte: from } },
    }),
    prisma.payment.findMany({
      where: { organizationId, paidAt: { gte: from } },
      select: { tier: true, amount: true, refunded: true, refundAmount: true },
    }),
    prisma.marketingSpend.aggregate({
      where: { organizationId, date: { gte: from } },
      _sum: { amount: true },
    }),
    prisma.expense.aggregate({
      where: { organizationId, date: { gte: from } },
      _sum: { amount: true },
    }),
    prisma.lead.findMany({
      where: { organizationId, createdAt: { gte: from } },
      select: { createdAt: true },
    }),
    prisma.user.findMany({
      where: { organizationId, role: { in: ["CALLER", "COUNSELLOR", "SALES_MANAGER"] } },
      select: {
        id: true,
        name: true,
        role: true,
        _count: { select: { callsMade: true, assignedLeads: true } },
      },
    }),
    prisma.lead.groupBy({
      by: ["status"],
      where: { organizationId },
      _count: true,
    }),
  ]);

  const grossRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const refunds = payments.reduce((sum, p) => sum + (p.refunded ? Number(p.refundAmount ?? 0) : 0), 0);
  const netRevenue = grossRevenue - refunds;
  const l1Sales = payments.filter((p) => p.tier === "L1").length;
  const l2Sales = payments.filter((p) => p.tier === "L2").length;
  const highTicketSales = payments.filter((p) => p.tier === "HIGH_TICKET").length;
  const totalSales = payments.length;

  const spend = Number(spends._sum.amount ?? 0);
  const expenseTotal = Number(expenses._sum.amount ?? 0);
  const profit = netRevenue - spend - expenseTotal;

  const attendancePercent = registeredCount > 0 ? (attendedCount / registeredCount) * 100 : 0;
  const noShowPercent = registeredCount > 0 ? 100 - attendancePercent : 0;

  const cpl = totalLeads > 0 ? spend / totalLeads : 0;
  const cpr = registrations > 0 ? spend / registrations : 0;
  const cps = totalSales > 0 ? spend / totalSales : 0;
  const roas = spend > 0 ? netRevenue / spend : 0;

  // Bucket leads by day for the trend chart
  const dayBuckets = new Map<string, number>();
  for (let i = days; i >= 0; i--) {
    const key = startOfDay(subDays(new Date(), i)).toISOString().slice(0, 10);
    dayBuckets.set(key, 0);
  }
  for (const row of leadsByDay) {
    const key = startOfDay(row.createdAt).toISOString().slice(0, 10);
    if (dayBuckets.has(key)) dayBuckets.set(key, (dayBuckets.get(key) ?? 0) + 1);
  }
  const leadTrend = Array.from(dayBuckets.entries()).map(([date, count]) => ({
    date: date.slice(5),
    leads: count,
  }));

  const FUNNEL_STAGES: { status: string; label: string }[] = [
    { status: "NEW", label: "New" },
    { status: "CONTACTED", label: "Contacted" },
    { status: "WEBINAR_REGISTERED", label: "Registered" },
    { status: "ATTENDED", label: "Attended" },
    { status: "SALES_CALL_SCHEDULED", label: "Sales call" },
    { status: "L1_PURCHASED", label: "L1 purchased" },
    { status: "L2_PURCHASED", label: "L2 purchased" },
    { status: "HIGH_TICKET", label: "High ticket" },
  ];
  const statusCountMap = new Map(statusGroups.map((g) => [g.status, g._count]));
  const funnel = FUNNEL_STAGES.map(({ status, label }) => ({
    stage: label,
    count: statusCountMap.get(status as never) ?? 0,
  }));

  return {
    totalLeads,
    newLeadsToday,
    registrations,
    attendancePercent,
    noShowPercent,
    l1Sales,
    l2Sales,
    highTicketSales,
    grossRevenue,
    netRevenue,
    spend,
    expenseTotal,
    profit,
    cpl,
    cpr,
    cps,
    roas,
    leadTrend,
    funnel,
    callers: callers.map((c) => ({
      id: c.id,
      name: c.name,
      role: c.role,
      calls: c._count.callsMade,
      assigned: c._count.assignedLeads,
    })),
  };
}
