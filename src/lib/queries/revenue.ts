import { prisma } from "@/lib/prisma";
import { subMonths, startOfMonth, format } from "date-fns";

export async function getRevenueData(organizationId: string) {
  const from = subMonths(startOfMonth(new Date()), 5);

  const [payments, spends, expenses] = await Promise.all([
    prisma.payment.findMany({
      where: { organizationId, paidAt: { gte: from } },
      select: { amount: true, refunded: true, refundAmount: true, paidAt: true, tier: true },
    }),
    prisma.marketingSpend.findMany({
      where: { organizationId, date: { gte: from } },
      select: { amount: true, date: true },
    }),
    prisma.expense.findMany({
      where: { organizationId, date: { gte: from } },
      select: { amount: true, date: true, category: true },
    }),
  ]);

  const grossRevenue = payments.reduce((s, p) => s + Number(p.amount), 0);
  const refunds = payments.reduce((s, p) => s + (p.refunded ? Number(p.refundAmount ?? 0) : 0), 0);
  const netRevenue = grossRevenue - refunds;
  const marketingSpend = spends.reduce((s, m) => s + Number(m.amount), 0);
  const teamSalary = expenses.filter((e) => e.category === "Team Salary").reduce((s, e) => s + Number(e.amount), 0);
  const otherExpenses = expenses
    .filter((e) => e.category !== "Team Salary")
    .reduce((s, e) => s + Number(e.amount), 0);
  const totalExpenses = teamSalary + otherExpenses;
  const profit = netRevenue - marketingSpend - totalExpenses;

  const expenseByCategory = new Map<string, number>();
  for (const e of expenses) expenseByCategory.set(e.category, (expenseByCategory.get(e.category) ?? 0) + Number(e.amount));

  // Monthly cash flow buckets
  const monthBuckets = new Map<string, { revenue: number; spend: number; expenses: number }>();
  for (let i = 5; i >= 0; i--) {
    const key = format(subMonths(new Date(), i), "MMM yy");
    monthBuckets.set(key, { revenue: 0, spend: 0, expenses: 0 });
  }
  for (const p of payments) {
    const key = format(p.paidAt, "MMM yy");
    if (monthBuckets.has(key)) monthBuckets.get(key)!.revenue += Number(p.amount);
  }
  for (const m of spends) {
    const key = format(m.date, "MMM yy");
    if (monthBuckets.has(key)) monthBuckets.get(key)!.spend += Number(m.amount);
  }
  for (const e of expenses) {
    const key = format(e.date, "MMM yy");
    if (monthBuckets.has(key)) monthBuckets.get(key)!.expenses += Number(e.amount);
  }
  const cashFlow = Array.from(monthBuckets.entries()).map(([month, v]) => ({
    month,
    revenue: v.revenue,
    costs: v.spend + v.expenses,
    profit: v.revenue - v.spend - v.expenses,
  }));

  return {
    grossRevenue,
    netRevenue,
    refunds,
    marketingSpend,
    teamSalary,
    otherExpenses,
    totalExpenses,
    profit,
    expenseByCategory: Array.from(expenseByCategory.entries()).map(([category, amount]) => ({ category, amount })),
    cashFlow,
  };
}
