import { prisma } from "@/lib/prisma";

const CHANNELS = [
  { source: "Facebook", channel: "Meta" },
  { source: "Google", channel: "Google" },
  { source: "YouTube", channel: "YouTube" },
  { source: "Organic", channel: "Organic" },
  { source: "Referral", channel: "Referral" },
];

export async function getMarketingData(organizationId: string) {
  const rows = await Promise.all(
    CHANNELS.map(async ({ source, channel }) => {
      const [leads, registrations, payments, spendAgg] = await Promise.all([
        prisma.lead.count({ where: { organizationId, source } }),
        prisma.webinarRegistration.count({ where: { webinar: { organizationId }, lead: { source } } }),
        prisma.payment.findMany({ where: { organizationId, lead: { source } }, select: { amount: true } }),
        prisma.marketingSpend.aggregate({
          where: { organizationId, campaign: { channel } },
          _sum: { amount: true },
        }),
      ]);

      const spend = Number(spendAgg._sum.amount ?? 0);
      const revenue = payments.reduce((s, p) => s + Number(p.amount), 0);
      const sales = payments.length;

      return {
        channel,
        source,
        spend,
        leads,
        registrations,
        sales,
        revenue,
        cpl: leads > 0 ? spend / leads : 0,
        cpr: registrations > 0 ? spend / registrations : 0,
        cps: sales > 0 ? spend / sales : 0,
        roas: spend > 0 ? revenue / spend : 0,
      };
    })
  );

  return rows.sort((a, b) => b.spend - a.spend);
}
