import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { seedDemoData, SEED_USERS } from "@/lib/seed-data";

export async function GET(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret");

  if (!process.env.SEED_SECRET) {
    return NextResponse.json({ error: "SEED_SECRET is not configured on the server" }, { status: 500 });
  }
  if (secret !== process.env.SEED_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await seedDemoData();

  if (result.alreadySeeded) {
    return NextResponse.json({ message: `Already seeded (${result.leadCount} leads exist) — nothing to do.` });
  }

  return NextResponse.json({
    message: `Seeded ${result.leadCount} leads and demo data.`,
    logins: SEED_USERS.map((u) => ({ email: u.email, password: "password123", role: u.role })),
  });
}
