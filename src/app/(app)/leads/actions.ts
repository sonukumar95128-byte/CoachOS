"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import type { LeadStatusValue } from "@/lib/lead-status";

export async function createLead(formData: FormData) {
  const user = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const mobile = String(formData.get("mobile") ?? "").trim();
  if (!name || !mobile) throw new Error("Name and mobile are required");

  const existing = await prisma.lead.findFirst({
    where: { organizationId: user.organizationId, mobile },
  });

  const lead = await prisma.lead.create({
    data: {
      organizationId: user.organizationId,
      name,
      mobile,
      whatsapp: String(formData.get("whatsapp") ?? "") || mobile,
      email: String(formData.get("email") ?? "") || null,
      city: String(formData.get("city") ?? "") || null,
      state: String(formData.get("state") ?? "") || null,
      occupation: String(formData.get("occupation") ?? "") || null,
      businessName: String(formData.get("businessName") ?? "") || null,
      source: String(formData.get("source") ?? "") || null,
      isDuplicate: Boolean(existing),
      assignedToId: String(formData.get("assignedToId") ?? "") || null,
    },
  });

  await prisma.leadActivity.create({
    data: {
      leadId: lead.id,
      type: "STATUS_CHANGE",
      message: `Lead created${existing ? " (possible duplicate mobile number)" : ""}`,
      actorId: user.id,
    },
  });
  await prisma.leadStageHistory.create({ data: { leadId: lead.id, status: "NEW" } });

  revalidatePath("/leads");
  return { id: lead.id, isDuplicate: Boolean(existing) };
}

export async function updateLeadStatus(leadId: string, status: LeadStatusValue) {
  const user = await requireUser();
  const lead = await prisma.lead.findFirst({ where: { id: leadId, organizationId: user.organizationId } });
  if (!lead) throw new Error("Lead not found");

  await prisma.lead.update({ where: { id: leadId }, data: { status } });
  await prisma.leadStageHistory.create({ data: { leadId, status } });
  await prisma.leadActivity.create({
    data: {
      leadId,
      type: "STATUS_CHANGE",
      message: `Status changed to ${status.replaceAll("_", " ")}`,
      actorId: user.id,
    },
  });

  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/pipeline");
}

export async function assignLead(leadId: string, assignedToId: string) {
  const user = await requireUser();
  const lead = await prisma.lead.findFirst({ where: { id: leadId, organizationId: user.organizationId } });
  if (!lead) throw new Error("Lead not found");

  await prisma.lead.update({ where: { id: leadId }, data: { assignedToId } });
  await prisma.leadActivity.create({
    data: { leadId, type: "ASSIGNED", message: "Lead reassigned", actorId: user.id },
  });

  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
}

export async function addLeadNote(leadId: string, formData: FormData) {
  const user = await requireUser();
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;

  const lead = await prisma.lead.findFirst({ where: { id: leadId, organizationId: user.organizationId } });
  if (!lead) throw new Error("Lead not found");

  await prisma.leadNote.create({ data: { leadId, body, authorId: user.id } });
  await prisma.leadActivity.create({
    data: { leadId, type: "NOTE_ADDED", message: "Note added", actorId: user.id },
  });

  revalidatePath(`/leads/${leadId}`);
}

export async function addTagToLead(leadId: string, tagName: string) {
  const user = await requireUser();
  const lead = await prisma.lead.findFirst({ where: { id: leadId, organizationId: user.organizationId } });
  if (!lead) throw new Error("Lead not found");

  const tag = await prisma.tag.upsert({
    where: { organizationId_name: { organizationId: user.organizationId, name: tagName } },
    update: {},
    create: { organizationId: user.organizationId, name: tagName },
  });

  await prisma.leadTag.upsert({
    where: { leadId_tagId: { leadId, tagId: tag.id } },
    update: {},
    create: { leadId, tagId: tag.id },
  });

  revalidatePath(`/leads/${leadId}`);
  revalidatePath("/leads");
}

export async function importLeadsCsv(formData: FormData) {
  const user = await requireUser();
  const file = formData.get("file") as File | null;
  if (!file) throw new Error("No file provided");

  const text = await file.text();
  const [headerLine, ...lines] = text.split(/\r?\n/).filter(Boolean);
  const headers = headerLine.split(",").map((h) => h.trim().toLowerCase());

  let created = 0;
  let duplicates = 0;

  for (const line of lines) {
    const cells = line.split(",").map((c) => c.trim());
    const row: Record<string, string> = {};
    headers.forEach((h, i) => (row[h] = cells[i] ?? ""));

    if (!row.name || !row.mobile) continue;

    const existing = await prisma.lead.findFirst({
      where: { organizationId: user.organizationId, mobile: row.mobile },
    });
    if (existing) {
      duplicates++;
      continue;
    }

    const lead = await prisma.lead.create({
      data: {
        organizationId: user.organizationId,
        name: row.name,
        mobile: row.mobile,
        email: row.email || null,
        city: row.city || null,
        state: row.state || null,
        source: row.source || "CSV Import",
      },
    });
    await prisma.leadStageHistory.create({ data: { leadId: lead.id, status: "NEW" } });
    created++;
  }

  revalidatePath("/leads");
  return { created, duplicates };
}
