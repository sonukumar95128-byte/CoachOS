import { prisma } from "@/lib/prisma";

export async function getCallQueue(organizationId: string, userId: string, role: string, mineOnly: boolean) {
  const showMine = mineOnly || !["COACH", "SUPER_ADMIN", "SALES_MANAGER"].includes(role);

  return prisma.lead.findMany({
    where: {
      organizationId,
      status: { notIn: ["LOST", "L2_PURCHASED", "HIGH_TICKET"] },
      ...(showMine ? { assignedToId: userId } : {}),
    },
    include: {
      calls: { orderBy: { createdAt: "desc" }, take: 3 },
      _count: { select: { calls: true } },
      assignedTo: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}
