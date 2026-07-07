"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function inviteTeamMember(formData: FormData) {
  const user = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "CALLER");
  if (!name || !email) throw new Error("Name and email are required");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("A user with this email already exists");

  const tempPassword = Math.random().toString(36).slice(-10);
  const passwordHash = await bcrypt.hash(tempPassword, 10);

  await prisma.user.create({
    data: { organizationId: user.organizationId, name, email, role: role as never, passwordHash },
  });

  revalidatePath("/team");
  return { tempPassword };
}

export async function toggleUserActive(userId: string, active: boolean) {
  const currentUser = await requireUser();
  const target = await prisma.user.findFirst({ where: { id: userId, organizationId: currentUser.organizationId } });
  if (!target) throw new Error("Not found");

  await prisma.user.update({ where: { id: userId }, data: { active } });
  revalidatePath("/team");
}
