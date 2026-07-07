import { prisma } from "@/lib/prisma";

export async function getBatches(organizationId: string) {
  const batches = await prisma.batch.findMany({
    where: { organizationId },
    include: {
      course: true,
      trainer: { select: { name: true } },
      students: true,
    },
    orderBy: { startDate: "desc" },
  });

  return batches.map((b) => {
    const studentCount = b.students.length;
    const avgProgress = studentCount > 0 ? b.students.reduce((s, st) => s + st.progressPercent, 0) / studentCount : 0;
    const avgAttendance = studentCount > 0 ? b.students.reduce((s, st) => s + st.attendancePercent, 0) / studentCount : 0;
    const completed = b.students.filter((s) => s.completed).length;
    return { ...b, studentCount, avgProgress, avgAttendance, completed };
  });
}

export async function getBatchDetail(organizationId: string, id: string) {
  return prisma.batch.findFirst({
    where: { id, organizationId },
    include: {
      course: true,
      trainer: { select: { name: true } },
      students: { include: { lead: true }, orderBy: { joinedAt: "desc" } },
      assignments: { include: { submissions: true } },
    },
  });
}
