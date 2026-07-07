import { prisma } from "@/lib/prisma";
import { LEAD_STATUSES } from "@/lib/lead-status";

const FUNNEL_ORDER = [
  "NEW",
  "CONTACTED",
  "WEBINAR_REGISTERED",
  "ATTENDED",
  "SALES_CALL_SCHEDULED",
  "L1_PURCHASED",
  "L2_PURCHASED",
  "HIGH_TICKET",
] as const;

export async function getPipelineData(organizationId: string) {
  const [columns, reachGroups] = await Promise.all([
    Promise.all(
      LEAD_STATUSES.map(async (status) => {
        const [count, leads] = await Promise.all([
          prisma.lead.count({ where: { organizationId, status } }),
          prisma.lead.findMany({
            where: { organizationId, status },
            orderBy: { updatedAt: "desc" },
            take: 25,
            select: { id: true, name: true, mobile: true, score: true, assignedTo: { select: { name: true } } },
          }),
        ]);
        return { status, count, leads };
      })
    ),
    prisma.leadStageHistory.groupBy({
      by: ["status"],
      where: { lead: { organizationId } },
      _count: { leadId: true },
    }),
  ]);

  const reachMap = new Map(reachGroups.map((g) => [g.status, g._count.leadId]));
  const funnel = FUNNEL_ORDER.map((status, i) => {
    const reached = reachMap.get(status) ?? 0;
    const previousReached = i > 0 ? reachMap.get(FUNNEL_ORDER[i - 1]) ?? 0 : null;
    const conversion = previousReached && previousReached > 0 ? (reached / previousReached) * 100 : null;
    return { status, reached, conversion };
  });

  return { columns, funnel };
}
