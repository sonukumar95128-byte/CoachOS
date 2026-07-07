import { prisma } from "@/lib/prisma";
import type { LeadStatusValue } from "@/lib/lead-status";

export async function getLeads(
  organizationId: string,
  opts: { search?: string; status?: string; assignedToId?: string; page?: number; pageSize?: number }
) {
  const page = opts.page ?? 1;
  const pageSize = opts.pageSize ?? 25;

  const where = {
    organizationId,
    ...(opts.status ? { status: opts.status as LeadStatusValue } : {}),
    ...(opts.assignedToId ? { assignedToId: opts.assignedToId } : {}),
    ...(opts.search
      ? {
          OR: [
            { name: { contains: opts.search, mode: "insensitive" as const } },
            { mobile: { contains: opts.search } },
            { email: { contains: opts.search, mode: "insensitive" as const } },
            { city: { contains: opts.search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        assignedTo: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
      },
    }),
    prisma.lead.count({ where }),
  ]);

  return { leads, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getLeadById(organizationId: string, id: string) {
  return prisma.lead.findFirst({
    where: { id, organizationId },
    include: {
      assignedTo: { select: { id: true, name: true } },
      tags: { include: { tag: true } },
      notes: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      activities: { include: { actor: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      documents: true,
      calls: { include: { caller: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
      registrations: { include: { webinar: true }, orderBy: { createdAt: "desc" } },
      payments: { orderBy: { paidAt: "desc" } },
      batchStudent: { include: { batch: true } },
    },
  });
}

export async function getAssignableUsers(organizationId: string) {
  return prisma.user.findMany({
    where: { organizationId, role: { in: ["CALLER", "COUNSELLOR", "SALES_MANAGER", "COACH"] } },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });
}

export async function getOrgTags(organizationId: string) {
  return prisma.tag.findMany({ where: { organizationId }, orderBy: { name: "asc" } });
}
