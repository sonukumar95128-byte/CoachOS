"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function toggleAutomation(id: string, isActive: boolean) {
  const user = await requireUser();
  const rule = await prisma.automationRule.findFirst({ where: { id, organizationId: user.organizationId } });
  if (!rule) throw new Error("Not found");

  await prisma.automationRule.update({ where: { id }, data: { isActive } });
  revalidatePath("/automation");
}

export async function createAutomation(formData: FormData) {
  const user = await requireUser();

  await prisma.automationRule.create({
    data: {
      organizationId: user.organizationId,
      name: String(formData.get("name") ?? ""),
      channel: String(formData.get("channel") ?? "WHATSAPP") as never,
      trigger: String(formData.get("trigger") ?? "REGISTRATION") as never,
      template: String(formData.get("template") ?? ""),
    },
  });

  revalidatePath("/automation");
}
