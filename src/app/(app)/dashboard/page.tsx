import {
  Users,
  UserPlus,
  Video,
  Eye,
  EyeOff,
  ShoppingBag,
  IndianRupee,
  Megaphone,
  Target,
  TrendingUp,
  Wallet,
  BadgePercent,
} from "lucide-react";

import { requireUser } from "@/lib/session";
import { getDashboardData } from "@/lib/queries/dashboard";
import { formatCurrency, formatNumber, formatPercent, initials } from "@/lib/utils";
import { StatCard } from "@/components/dashboard/stat-card";
import { LeadTrendChart } from "@/components/dashboard/lead-trend-chart";
import { FunnelChart } from "@/components/dashboard/funnel-chart";
import { DateRangeFilter } from "@/components/dashboard/date-range-filter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ROLE_LABELS } from "@/lib/permissions";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const user = await requireUser();
  const { range } = await searchParams;
  const days = Number(range ?? "30") || 30;

  const data = await getDashboardData(user.organizationId, days);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Executive dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Funnel health and revenue for the last {days} days.
          </p>
        </div>
        <DateRangeFilter current={String(days)} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        <StatCard label="Total leads" value={formatNumber(data.totalLeads)} icon={Users} />
        <StatCard label="New leads today" value={formatNumber(data.newLeadsToday)} icon={UserPlus} accent="success" />
        <StatCard label="Webinar registrations" value={formatNumber(data.registrations)} icon={Video} />
        <StatCard
          label="Attendance %"
          value={formatPercent(data.attendancePercent)}
          icon={Eye}
          accent="success"
        />
        <StatCard label="No-show %" value={formatPercent(data.noShowPercent)} icon={EyeOff} accent="warning" />
        <StatCard label="L1 sales" value={formatNumber(data.l1Sales)} icon={ShoppingBag} />
        <StatCard label="L2 sales" value={formatNumber(data.l2Sales)} icon={ShoppingBag} />
        <StatCard label="High ticket" value={formatNumber(data.highTicketSales)} icon={BadgePercent} />
        <StatCard label="Revenue (net)" value={formatCurrency(data.netRevenue)} icon={IndianRupee} accent="success" />
        <StatCard label="Marketing spend" value={formatCurrency(data.spend)} icon={Megaphone} />
        <StatCard
          label="Profit"
          value={formatCurrency(data.profit)}
          icon={Wallet}
          accent={data.profit >= 0 ? "success" : "destructive"}
        />
        <StatCard label="ROAS" value={`${data.roas.toFixed(2)}x`} icon={TrendingUp} accent="success" />
        <StatCard label="Cost per lead" value={formatCurrency(data.cpl)} icon={Target} />
        <StatCard label="Cost per registration" value={formatCurrency(data.cpr)} icon={Target} />
        <StatCard label="Cost per sale" value={formatCurrency(data.cps)} icon={Target} />
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Lead volume</CardTitle>
            <CardDescription>New leads created per day</CardDescription>
          </CardHeader>
          <CardContent>
            <LeadTrendChart data={data.leadTrend} />
          </CardContent>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Sales funnel</CardTitle>
            <CardDescription>All-time leads by stage</CardDescription>
          </CardHeader>
          <CardContent>
            <FunnelChart data={data.funnel} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Team performance</CardTitle>
          <CardDescription>Calls made and leads assigned, all-time</CardDescription>
        </CardHeader>
        <CardContent>
          {data.callers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No caller activity yet.</p>
          ) : (
            <div className="flex flex-col divide-y">
              {data.callers.map((c) => (
                <div key={c.id} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">
                        {initials(c.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col leading-tight">
                      <span className="text-sm font-medium">{c.name}</span>
                      <span className="text-xs text-muted-foreground">{ROLE_LABELS[c.role] ?? c.role}</span>
                    </div>
                  </div>
                  <div className="flex gap-6 text-sm">
                    <div className="text-right">
                      <div className="font-medium">{c.calls}</div>
                      <div className="text-xs text-muted-foreground">calls</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{c.assigned}</div>
                      <div className="text-xs text-muted-foreground">assigned</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
