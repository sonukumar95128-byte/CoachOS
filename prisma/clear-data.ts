import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  await prisma.$transaction([
    prisma.assignmentSubmission.deleteMany(),
    prisma.assignment.deleteMany(),
    prisma.batchStudent.deleteMany(),
    prisma.batch.deleteMany(),
    prisma.course.deleteMany(),
    prisma.formSubmission.deleteMany(),
    prisma.formField.deleteMany(),
    prisma.form.deleteMany(),
    prisma.leadStageHistory.deleteMany(),
    prisma.leadActivity.deleteMany(),
    prisma.leadNote.deleteMany(),
    prisma.leadDocument.deleteMany(),
    prisma.leadTag.deleteMany(),
    prisma.webinarRegistration.deleteMany(),
    prisma.webinar.deleteMany(),
    prisma.call.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.lead.deleteMany(),
    prisma.tag.deleteMany(),
    prisma.marketingSpend.deleteMany(),
    prisma.campaign.deleteMany(),
    prisma.expense.deleteMany(),
    prisma.dailyTarget.deleteMany(),
    prisma.automationRule.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.activityLog.deleteMany(),
    prisma.session.deleteMany(),
    prisma.account.deleteMany(),
    prisma.user.deleteMany(),
    prisma.organization.deleteMany(),
  ]);
  console.log("Cleared all demo data.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
