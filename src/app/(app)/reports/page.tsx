import { requireUser } from "@/lib/session";
import { getReportBySource, getReportByCaller, getReportByWebinar, getReportByBatch } from "@/lib/queries/reports";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ROLE_LABELS } from "@/lib/permissions";

export default async function ReportsPage() {
  const user = await requireUser();
  const [bySource, byCaller, byWebinar, byBatch] = await Promise.all([
    getReportBySource(user.organizationId),
    getReportByCaller(user.organizationId),
    getReportByWebinar(user.organizationId),
    getReportByBatch(user.organizationId),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold">Reports</h1>
        <p className="text-sm text-muted-foreground">Performance broken down by source, caller, webinar and batch</p>
      </div>

      <Tabs defaultValue="source">
        <TabsList>
          <TabsTrigger value="source">By Source</TabsTrigger>
          <TabsTrigger value="caller">By Caller</TabsTrigger>
          <TabsTrigger value="webinar">By Webinar</TabsTrigger>
          <TabsTrigger value="batch">By Batch</TabsTrigger>
        </TabsList>

        <TabsContent value="source" className="mt-3">
          <Card className="overflow-hidden py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Source</TableHead>
                  <TableHead>Leads</TableHead>
                  <TableHead>Sales</TableHead>
                  <TableHead>Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bySource.map((r) => (
                  <TableRow key={r.source}>
                    <TableCell className="font-medium">{r.source}</TableCell>
                    <TableCell>{formatNumber(r.leads)}</TableCell>
                    <TableCell>{formatNumber(r.sales)}</TableCell>
                    <TableCell>{formatCurrency(r.revenue)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="caller" className="mt-3">
          <Card className="overflow-hidden py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Total calls</TableHead>
                  <TableHead>Purchases closed</TableHead>
                  <TableHead>Assigned leads</TableHead>
                  <TableHead>Conversion %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {byCaller.map((r) => (
                  <TableRow key={r.name}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>{ROLE_LABELS[r.role] ?? r.role}</TableCell>
                    <TableCell>{formatNumber(r.totalCalls)}</TableCell>
                    <TableCell>{formatNumber(r.purchased)}</TableCell>
                    <TableCell>{formatNumber(r.assignedLeads)}</TableCell>
                    <TableCell>
                      {formatPercent(r.assignedLeads > 0 ? (r.converted / r.assignedLeads) * 100 : 0)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="webinar" className="mt-3">
          <Card className="overflow-hidden py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Webinar</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Registrations</TableHead>
                  <TableHead>Attended</TableHead>
                  <TableHead>Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {byWebinar.map((r) => (
                  <TableRow key={r.name + r.date.toISOString()}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>{r.date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</TableCell>
                    <TableCell>{formatNumber(r.registrations)}</TableCell>
                    <TableCell>{formatNumber(r.attended)}</TableCell>
                    <TableCell>{formatCurrency(r.revenue)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="batch" className="mt-3">
          <Card className="overflow-hidden py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Batch</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Completed</TableHead>
                  <TableHead>Avg progress</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {byBatch.map((r) => (
                  <TableRow key={r.name}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>{r.tier}</TableCell>
                    <TableCell>{formatNumber(r.students)}</TableCell>
                    <TableCell>{formatNumber(r.completed)}</TableCell>
                    <TableCell>{formatPercent(r.avgProgress, 0)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
