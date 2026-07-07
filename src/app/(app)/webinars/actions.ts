"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function createWebinar(formData: FormData) {
  const user = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const date = String(formData.get("date") ?? "");
  if (!name || !date) throw new Error("Name and date are required");

  await prisma.webinar.create({
    data: {
      organizationId: user.organizationId,
      name,
      coachId: user.role === "COACH" ? user.id : null,
      date: new Date(date),
      durationMinutes: Number(formData.get("durationMinutes") ?? 90),
      zoomLink: String(formData.get("zoomLink") ?? "") || null,
      meetLink: String(formData.get("meetLink") ?? "") || null,
      capacity: formData.get("capacity") ? Number(formData.get("capacity")) : null,
      language: String(formData.get("language") ?? "English"),
    },
  });

  revalidatePath("/webinars");
}
