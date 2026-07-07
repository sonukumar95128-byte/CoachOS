import { prisma } from "@/lib/prisma";

export async function getWebinars(organizationId: string) {
  const webinars = await prisma.webinar.findMany({
    where: { organizationId },
    include: {
      coach: { select: { name: true } },
      registrations: {
        include: { lead: { include: { payments: true } } },
      },
    },
    orderBy: { date: "desc" },
  });

  return webinars.map((w) => {
    const registrations = w.registrations.length;
    const attended = w.registrations.filter((r) => r.attended).length;
    const revenue = w.registrations.reduce(
      (sum, r) => sum + r.lead.payments.reduce((s, p) => s + Number(p.amount), 0),
      0
    );
    const attendancePercent = registrations > 0 ? (attended / registrations) * 100 : 0;
    const noShowPercent = registrations > 0 ? 100 - attendancePercent : 0;
    const conversionPercent = registrations > 0 ? (w.registrations.filter((r) => r.lead.payments.length > 0).length / registrations) * 100 : 0;

    return {
      id: w.id,
      name: w.name,
      coachName: w.coach?.name ?? "Unassigned",
      date: w.date,
      durationMinutes: w.durationMinutes,
      zoomLink: w.zoomLink,
      meetLink: w.meetLink,
      capacity: w.capacity,
      language: w.language,
      registrations,
      attended,
      revenue,
      attendancePercent,
      noShowPercent,
      conversionPercent,
    };
  });
}

export async function getWebinarDetail(organizationId: string, id: string) {
  const webinar = await prisma.webinar.findFirst({
    where: { id, organizationId },
    include: {
      coach: { select: { name: true } },
      registrations: {
        include: { lead: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  return webinar;
}
