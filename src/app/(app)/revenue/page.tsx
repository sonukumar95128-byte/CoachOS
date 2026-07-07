import { requireUser } from "@/lib/session";
import { getRevenueData } from "@/lib/queries/revenue";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { CashflowChart } from "@/components/revenue/cashflow-chart";
import { IndianRupee, Wallet, TrendingDown, Megaphone, Users, Receipt } from "lucide-react";

export default async function RevenuePage() {
  const user = await requireUser();
  const data = await getRevenueData(user.organizationId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold">Revenue</h1>
        <p className="text-sm text-muted-foreground">Financial overview for the last 6 months</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Gross revenue" value={formatCurrency(data.grossRevenue)} icon={IndianRupee} />
        <StatCard label="Net revenue" value={formatCurrency(data.netRevenue)} icon={IndianRupee} accent="success" />
        <StatCard label="Refunds" value={formatCurrency(data.refunds)} icon={TrendingDown} accent="warning" />
        <StatCard label="Marketing spend" value={formatCurrency(data.marketingSpend)} icon={Megaphone} />
        <StatCard label="Team salary" value={formatCurrency(data.teamSalary)} icon={Users} />
        <StatCard
          label="Profit"
          value={formatCurrency(data.profit)}
          icon={Wallet}
          accent={data.profit >= 0 ? "success" : "destructive"}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Cash flow</CardTitle>
          <CardDescription>Revenue vs costs vs profit, monthly</CardDescription>
        </CardHeader>
        <CardContent>
          <CashflowChart data={data.cashFlow} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Expenses by category</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {data.expenseByCategory.length === 0 && (
            <p className="text-sm text-muted-foreground">No expenses logged.</p>
          )}
          {data.expenseByCategory.map((e) => (
            <div key={e.category} className="flex items-center justify-between py-2 text-sm">
              <span className="flex items-center gap-2">
                <Receipt className="size-3.5 text-muted-foreground" />
                {e.category}
              </span>
              <span className="font-medium">{formatCurrency(e.amount)}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
