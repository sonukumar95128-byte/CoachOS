import { requireUser } from "@/lib/session";
import { getMarketingData } from "@/lib/queries/marketing";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ChannelSpendChart } from "@/components/marketing/channel-spend-chart";

export default async function MarketingPage() {
  const user = await requireUser();
  const channels = await getMarketingData(user.organizationId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold">Marketing</h1>
        <p className="text-sm text-muted-foreground">Spend and funnel performance by channel</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Spend by channel</CardTitle>
          <CardDescription>All-time marketing spend</CardDescription>
        </CardHeader>
        <CardContent>
          <ChannelSpendChart data={channels.map((c) => ({ channel: c.channel, spend: c.spend }))} />
        </CardContent>
      </Card>

      <Card className="overflow-hidden py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Channel</TableHead>
              <TableHead>Spend</TableHead>
              <TableHead>Leads</TableHead>
              <TableHead>Registrations</TableHead>
              <TableHead>Sales</TableHead>
              <TableHead>Revenue</TableHead>
              <TableHead>CPL</TableHead>
              <TableHead>CPR</TableHead>
              <TableHead>CPS</TableHead>
              <TableHead>ROAS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {channels.map((c) => (
              <TableRow key={c.channel}>
                <TableCell className="font-medium">{c.channel}</TableCell>
                <TableCell>{formatCurrency(c.spend)}</TableCell>
                <TableCell>{formatNumber(c.leads)}</TableCell>
                <TableCell>{formatNumber(c.registrations)}</TableCell>
                <TableCell>{formatNumber(c.sales)}</TableCell>
                <TableCell>{formatCurrency(c.revenue)}</TableCell>
                <TableCell>{formatCurrency(c.cpl)}</TableCell>
                <TableCell>{formatCurrency(c.cpr)}</TableCell>
                <TableCell>{formatCurrency(c.cps)}</TableCell>
                <TableCell className="font-medium">{c.roas.toFixed(2)}x</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
