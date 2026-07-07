"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import type { CALL_OUTCOMES } from "@/lib/lead-status";

export async function logCall(leadId: string, formData: FormData) {
  const user = await requireUser();
  const lead = await prisma.lead.findFirst({ where: { id: leadId, organizationId: user.organizationId } });
  if (!lead) throw new Error("Lead not found");

  const outcome = String(formData.get("outcome") ?? "") as (typeof CALL_OUTCOMES)[number];
  const durationSeconds = Number(formData.get("durationSeconds") ?? 0);
  const notes = String(formData.get("notes") ?? "") || null;

  await prisma.call.create({
    data: { organizationId: user.organizationId, leadId, callerId: user.id, outcome, durationSeconds, notes },
  });

  await prisma.leadActivity.create({
    data: { leadId, type: "CALL_LOGGED", message: `Call logged: ${outcome.replaceAll("_", " ")}`, actorId: user.id },
  });

  const outcomeToStatus: Record<string, string> = {
    WILL_ATTEND: "REMINDER_SENT",
    JOINED_WEBINAR: "ATTENDED",
    PURCHASED: "L1_PURCHASED",
  };
  const nextStatus = outcomeToStatus[outcome];
  if (nextStatus) {
    await prisma.lead.update({ where: { id: leadId }, data: { status: nextStatus as never } });
    await prisma.leadStageHistory.create({ data: { leadId, status: nextStatus as never } });
  } else if (lead.status === "NEW") {
    await prisma.lead.update({ where: { id: leadId }, data: { status: "CONTACTED" } });
    await prisma.leadStageHistory.create({ data: { leadId, status: "CONTACTED" } });
  }

  revalidatePath("/calling");
  revalidatePath(`/leads/${leadId}`);
}
