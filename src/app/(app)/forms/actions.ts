"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const DEFAULT_FIELDS = [
  { label: "Full Name", fieldKey: "name", type: "TEXT", required: true, order: 0 },
  { label: "Mobile Number", fieldKey: "mobile", type: "PHONE", required: true, order: 1 },
  { label: "WhatsApp Number", fieldKey: "whatsapp", type: "PHONE", required: false, order: 2 },
  { label: "Email", fieldKey: "email", type: "EMAIL", required: true, order: 3 },
  { label: "City", fieldKey: "city", type: "TEXT", required: false, order: 4 },
] as const;

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createForm(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required");

  let slug = slugify(name);
  const existing = await prisma.form.findFirst({ where: { organizationId: user.organizationId, slug } });
  if (existing) slug = `${slug}-${Math.random().toString(36).slice(-4)}`;

  const form = await prisma.form.create({
    data: {
      organizationId: user.organizationId,
      name,
      slug,
      thankYouTitle: String(formData.get("thankYouTitle") ?? "Thank you!"),
      thankYouBody: String(formData.get("thankYouBody") ?? "We'll be in touch shortly."),
      webhookUrl: String(formData.get("webhookUrl") ?? "") || null,
      fields: { create: DEFAULT_FIELDS.map((f) => ({ ...f })) },
    },
  });

  revalidatePath("/forms");
  return { slug: form.slug };
}

export async function submitPublicForm(slug: string, formData: FormData) {
  const form = await prisma.form.findFirst({ where: { slug, isActive: true }, include: { fields: true } });
  if (!form) throw new Error("Form not found");

  const data: Record<string, string> = {};
  for (const field of form.fields) {
    data[field.fieldKey] = String(formData.get(field.fieldKey) ?? "");
  }

  if (!data.name || !data.mobile) throw new Error("Name and mobile are required");

  const lead = await prisma.lead.create({
    data: {
      organizationId: form.organizationId,
      name: data.name,
      mobile: data.mobile,
      whatsapp: data.whatsapp || data.mobile,
      email: data.email || null,
      city: data.city || null,
      source: "Form",
      campaign: form.name,
    },
  });

  await prisma.leadStageHistory.create({ data: { leadId: lead.id, status: "NEW" } });
  await prisma.leadActivity.create({
    data: { leadId: lead.id, type: "FORM_SUBMITTED", message: `Submitted form "${form.name}"` },
  });

  await prisma.formSubmission.create({ data: { formId: form.id, leadId: lead.id, data } });

  return { thankYouTitle: form.thankYouTitle, thankYouBody: form.thankYouBody };
}
