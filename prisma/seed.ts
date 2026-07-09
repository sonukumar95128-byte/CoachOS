import "dotenv/config";

import { prisma } from "../src/lib/prisma";
import { seedDemoData, SEED_USERS } from "../src/lib/seed-data";

async function main() {
  console.log("Seeding CoachOS demo data...");
  const result = await seedDemoData();

  if (result.alreadySeeded) {
    console.log(`Already seeded (${result.leadCount} leads exist) — skipping.`);
    return;
  }

  console.log("Seed complete.");
  console.log("Login with any of:");
  for (const u of SEED_USERS) console.log(`  ${u.email} / password123 (${u.role})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
