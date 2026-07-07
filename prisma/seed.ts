import "dotenv/config";
import bcrypt from "bcryptjs";
import { subDays, addDays } from "date-fns";

import { prisma } from "../src/lib/prisma";

const CITIES = [
  ["Mumbai", "Maharashtra"],
  ["Delhi", "Delhi"],
  ["Bengaluru", "Karnataka"],
  ["Pune", "Maharashtra"],
  ["Hyderabad", "Telangana"],
  ["Ahmedabad", "Gujarat"],
  ["Jaipur", "Rajasthan"],
  ["Chandigarh", "Punjab"],
  ["Lucknow", "Uttar Pradesh"],
  ["Kochi", "Kerala"],
];

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Ishaan", "Kabir", "Ananya", "Diya", "Saanvi", "Myra", "Aadhya",
  "Rohan", "Kavya", "Neha", "Priya", "Rahul", "Sanya", "Arjun", "Meera", "Karan", "Pooja",
];
const LAST_NAMES = ["Sharma", "Verma", "Iyer", "Gupta", "Patel", "Nair", "Reddy", "Singh", "Mehta", "Rao"];

const SOURCES = ["Facebook", "Google", "YouTube", "Organic", "Referral"];
const OCCUPATIONS = ["Salaried", "Business Owner", "Freelancer", "Student", "Homemaker"];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  console.log("Seeding CoachOS demo data...");

  const passwordHash = await bcrypt.hash("password123", 10);

  const org = await prisma.organization.upsert({
    where: { slug: "meera-coaching" },
    update: {},
    create: {
      name: "Meera Coaching Academy",
      slug: "meera-coaching",
      plan: "GROWTH",
      brandColor: "#4a3aa7",
    },
  });

  const usersData = [
    { name: "Meera Kapoor", email: "coach@coachos.dev", role: "COACH" as const },
    { name: "Aditi Rao", email: "admin@coachos.dev", role: "SUPER_ADMIN" as const },
    { name: "Kabir Sethi", email: "marketing@coachos.dev", role: "MARKETING_MANAGER" as const },
    { name: "Ritu Malhotra", email: "sales@coachos.dev", role: "SALES_MANAGER" as const },
    { name: "Arjun Nair", email: "caller1@coachos.dev", role: "CALLER" as const },
    { name: "Sanya Kapoor", email: "caller2@coachos.dev", role: "CALLER" as const },
    { name: "Priya Menon", email: "counsellor@coachos.dev", role: "COUNSELLOR" as const },
    { name: "Rahul Verma", email: "trainer@coachos.dev", role: "TRAINER" as const },
    { name: "Neha Gupta", email: "accountant@coachos.dev", role: "ACCOUNTANT" as const },
  ];

  const users: Record<string, Awaited<ReturnType<typeof prisma.user.upsert>>> = {};
  for (const u of usersData) {
    users[u.email] = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, organizationId: org.id, passwordHash },
    });
  }

  const coach = users["coach@coachos.dev"];
  const callers = [users["caller1@coachos.dev"], users["caller2@coachos.dev"], users["counsellor@coachos.dev"]];
  const trainer = users["trainer@coachos.dev"];

  // Courses
  const l1Course = await prisma.course.create({
    data: { organizationId: org.id, name: "Foundations Bootcamp", tier: "L1", price: 4999 },
  });
  const l2Course = await prisma.course.create({
    data: { organizationId: org.id, name: "Advanced Mastery Program", tier: "L2", price: 24999 },
  });
  await prisma.course.create({
    data: { organizationId: org.id, name: "1:1 Mastermind", tier: "High Ticket", price: 99999 },
  });

  // Tags
  const tagHot = await prisma.tag.create({ data: { organizationId: org.id, name: "Hot Lead", color: "#e34948" } });
  const tagReferral = await prisma.tag.create({
    data: { organizationId: org.id, name: "Referral", color: "#1baf7a" },
  });

  // Campaigns + marketing spend
  const campaignDefs = [
    { name: "FB Lead Gen — Q3", channel: "Meta" },
    { name: "Google Search — Brand", channel: "Google" },
    { name: "YouTube Influencer Promo", channel: "YouTube" },
    { name: "Organic Social", channel: "Organic" },
    { name: "Referral Program", channel: "Referral" },
  ];
  const campaigns = [];
  for (const c of campaignDefs) {
    const campaign = await prisma.campaign.create({
      data: { organizationId: org.id, name: c.name, channel: c.channel, startDate: subDays(new Date(), 60) },
    });
    campaigns.push(campaign);
    if (c.channel === "Meta" || c.channel === "Google" || c.channel === "YouTube") {
      for (let i = 0; i < 45; i++) {
        await prisma.marketingSpend.create({
          data: {
            organizationId: org.id,
            campaignId: campaign.id,
            date: subDays(new Date(), i),
            amount: randomInt(800, 4500),
          },
        });
      }
    }
  }

  // Webinars
  const webinars = [];
  for (let i = 0; i < 4; i++) {
    const webinar = await prisma.webinar.create({
      data: {
        organizationId: org.id,
        name: `Wealth Building Masterclass — Batch ${i + 1}`,
        coachId: coach.id,
        date: subDays(new Date(), i * 7),
        durationMinutes: 90,
        zoomLink: "https://zoom.us/j/demo",
        capacity: 500,
        language: "English",
      },
    });
    webinars.push(webinar);
  }

  // Batches
  const l1Batch = await prisma.batch.create({
    data: {
      organizationId: org.id,
      name: "L1 — Foundations Jan Cohort",
      courseId: l1Course.id,
      trainerId: trainer.id,
      startDate: subDays(new Date(), 20),
      endDate: addDays(new Date(), 10),
      whatsappGroup: "https://chat.whatsapp.com/demo-l1",
      zoomLink: "https://zoom.us/j/l1demo",
    },
  });
  const l2Batch = await prisma.batch.create({
    data: {
      organizationId: org.id,
      name: "L2 — Advanced Mastery Cohort",
      courseId: l2Course.id,
      trainerId: trainer.id,
      startDate: subDays(new Date(), 10),
      endDate: addDays(new Date(), 30),
      whatsappGroup: "https://chat.whatsapp.com/demo-l2",
      zoomLink: "https://zoom.us/j/l2demo",
    },
  });
  const assignment1 = await prisma.assignment.create({
    data: { batchId: l1Batch.id, title: "Define your 90-day goal", dueDate: addDays(new Date(), 3) },
  });

  const STATUS_WEIGHTS: { status: import("@/generated/prisma/client").LeadStatus; weight: number }[] = [
    { status: "NEW", weight: 22 },
    { status: "CONTACT_PENDING", weight: 10 },
    { status: "CONTACTED", weight: 14 },
    { status: "WEBINAR_REGISTERED", weight: 16 },
    { status: "REMINDER_SENT", weight: 6 },
    { status: "ATTENDED", weight: 12 },
    { status: "NO_SHOW", weight: 8 },
    { status: "SALES_CALL_SCHEDULED", weight: 6 },
    { status: "L1_PURCHASED", weight: 8 },
    { status: "L2_PURCHASED", weight: 4 },
    { status: "HIGH_TICKET", weight: 1 },
    { status: "LOST", weight: 5 },
  ];
  const statusPool: string[] = STATUS_WEIGHTS.flatMap((s) => Array(s.weight).fill(s.status));

  const FUNNEL_ORDER = [
    "NEW",
    "CONTACT_PENDING",
    "CONTACTED",
    "WEBINAR_REGISTERED",
    "REMINDER_SENT",
    "ATTENDED",
    "SALES_CALL_SCHEDULED",
    "L1_PURCHASED",
    "L2_PURCHASED",
    "HIGH_TICKET",
  ];

  let batchStudentCount = 0;

  for (let i = 0; i < 140; i++) {
    const status = pick(statusPool) as (typeof STATUS_WEIGHTS)[number]["status"];
    const [city, state] = pick(CITIES);
    const name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
    const source = pick(SOURCES);
    const createdAt = subDays(new Date(), randomInt(0, 60));
    const campaign = source === "Facebook" ? campaigns[0] : source === "Google" ? campaigns[1] : source === "YouTube" ? campaigns[2] : null;

    const lead = await prisma.lead.create({
      data: {
        organizationId: org.id,
        name,
        mobile: `9${randomInt(100000000, 999999999)}`,
        whatsapp: `9${randomInt(100000000, 999999999)}`,
        email: `${name.toLowerCase().replace(" ", ".")}${i}@example.com`,
        city,
        state,
        country: "India",
        occupation: pick(OCCUPATIONS),
        experience: `${randomInt(0, 15)} years`,
        source,
        campaign: campaign?.name,
        utmSource: source.toLowerCase(),
        utmMedium: source === "Organic" ? "organic" : "cpc",
        utmCampaign: campaign?.name?.toLowerCase().replace(/\s+/g, "-"),
        status,
        score: randomInt(10, 95),
        assignedToId: pick(callers)!.id,
        registeredAt: createdAt,
        createdAt,
      },
    });

    // Stage history up to current status
    const idx = FUNNEL_ORDER.indexOf(status);
    if (idx >= 0) {
      for (let s = 0; s <= idx; s++) {
        await prisma.leadStageHistory.create({
          data: {
            leadId: lead.id,
            status: FUNNEL_ORDER[s] as never,
            enteredAt: addDays(createdAt, s),
          },
        });
      }
    }

    if (i % 11 === 0) {
      await prisma.leadTag.create({ data: { leadId: lead.id, tagId: tagHot.id } });
    }
    if (source === "Referral") {
      await prisma.leadTag.create({ data: { leadId: lead.id, tagId: tagReferral.id } });
    }

    if (["WEBINAR_REGISTERED", "REMINDER_SENT", "ATTENDED", "NO_SHOW", "SALES_CALL_SCHEDULED", "L1_PURCHASED", "L2_PURCHASED", "HIGH_TICKET"].includes(status)) {
      const webinar = pick(webinars);
      const attended = ["ATTENDED", "SALES_CALL_SCHEDULED", "L1_PURCHASED", "L2_PURCHASED", "HIGH_TICKET"].includes(status);
      await prisma.webinarRegistration.create({
        data: {
          webinarId: webinar.id,
          leadId: lead.id,
          attended,
          watchTimeMinutes: attended ? randomInt(20, 90) : 0,
          joinTime: attended ? webinar.date : null,
        },
      });
    }

    if (!["NEW"].includes(status)) {
      const outcomes = ["INTERESTED", "WILL_ATTEND", "BUSY", "FOLLOW_UP", "NO_ANSWER", "JOINED_WEBINAR"];
      await prisma.call.create({
        data: {
          organizationId: org.id,
          leadId: lead.id,
          callerId: pick(callers)!.id,
          outcome: pick(outcomes) as never,
          durationSeconds: randomInt(30, 600),
          notes: "Follow-up call regarding webinar & program interest.",
          createdAt: addDays(createdAt, 1),
        },
      });
    }

    if (["L1_PURCHASED", "L2_PURCHASED", "HIGH_TICKET"].includes(status)) {
      const tier = status === "L1_PURCHASED" ? "L1" : status === "L2_PURCHASED" ? "L2" : "HIGH_TICKET";
      const amount = tier === "L1" ? 4999 : tier === "L2" ? 24999 : 99999;
      await prisma.payment.create({
        data: {
          organizationId: org.id,
          leadId: lead.id,
          tier: tier as never,
          amount,
          provider: "razorpay",
          paidAt: addDays(createdAt, 2),
        },
      });

      if (batchStudentCount < 30 && (tier === "L1" || tier === "L2")) {
        const student = await prisma.batchStudent.create({
          data: {
            batchId: tier === "L1" ? l1Batch.id : l2Batch.id,
            leadId: lead.id,
            progressPercent: randomInt(10, 100),
            attendancePercent: randomInt(40, 100),
            completed: Math.random() > 0.7,
            joinedAt: addDays(createdAt, 2),
          },
        });
        batchStudentCount++;
        if (tier === "L1" && Math.random() > 0.5) {
          await prisma.assignmentSubmission.create({
            data: { assignmentId: assignment1.id, studentId: student.id, grade: pick(["A", "B", "A+", "Pending"]) },
          });
        }
      }
    }
  }

  // Expenses
  const expenseCategories = ["Team Salary", "Software Tools", "Office Rent", "Zoom Subscription"];
  for (let i = 0; i < 30; i += 3) {
    await prisma.expense.create({
      data: {
        organizationId: org.id,
        category: pick(expenseCategories),
        amount: randomInt(5000, 60000),
        date: subDays(new Date(), i),
      },
    });
  }

  // Daily targets
  for (let i = 0; i < 14; i++) {
    await prisma.dailyTarget.upsert({
      where: { organizationId_date: { organizationId: org.id, date: subDays(new Date(), i) } },
      update: {},
      create: {
        organizationId: org.id,
        date: subDays(new Date(), i),
        leadsTarget: 15,
        salesTarget: 3,
        revenueTarget: 50000,
      },
    });
  }

  // Automation rules
  await prisma.automationRule.createMany({
    data: [
      {
        organizationId: org.id,
        name: "Webinar registration confirmation",
        channel: "WHATSAPP",
        trigger: "REGISTRATION",
        template: "Hi {{name}}, you're registered for {{webinar}} on {{date}}. See you there!",
      },
      {
        organizationId: org.id,
        name: "Webinar starting reminder",
        channel: "WHATSAPP",
        trigger: "WEBINAR_STARTING",
        template: "{{name}}, the webinar is starting in 15 minutes: {{link}}",
      },
      {
        organizationId: org.id,
        name: "Missed webinar follow-up",
        channel: "EMAIL",
        trigger: "MISSED_WEBINAR",
        template: "We missed you at {{webinar}}! Watch the replay here: {{replay_link}}",
      },
      {
        organizationId: org.id,
        name: "Purchase confirmation",
        channel: "EMAIL",
        trigger: "PAYMENT_SUCCESS",
        template: "Thank you {{name}} for enrolling in {{course}}! Your batch starts {{start_date}}.",
      },
    ],
  });

  // Form
  const form = await prisma.form.create({
    data: {
      organizationId: org.id,
      name: "Webinar Registration Form",
      slug: "webinar-registration",
      thankYouTitle: "You're in!",
      thankYouBody: "Check your WhatsApp for the webinar link.",
      fields: {
        create: [
          { label: "Full Name", fieldKey: "name", type: "TEXT", required: true, order: 0 },
          { label: "Mobile Number", fieldKey: "mobile", type: "PHONE", required: true, order: 1 },
          { label: "Email", fieldKey: "email", type: "EMAIL", required: true, order: 2 },
          { label: "City", fieldKey: "city", type: "TEXT", required: false, order: 3 },
        ],
      },
    },
  });
  console.log(`Created form: ${form.name}`);

  console.log("Seed complete.");
  console.log("Login with any of:");
  for (const u of usersData) console.log(`  ${u.email} / password123 (${u.role})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
