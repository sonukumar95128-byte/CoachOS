import Link from "next/link";

import { requireUser } from "@/lib/session";
import { getPipelineData } from "@/lib/queries/pipeline";
import { formatNumber, formatPercent } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LEAD_STATUS_META } from "@/lib/lead-status";

export default async function PipelinePage() {
  const user = await requireUser();
  const { columns, funnel } = await getPipelineData(user.organizationId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold">Sales pipeline</h1>
        <p className="text-sm text-muted-foreground">Stage-to-stage conversion and live board</p>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-1 pt-5">
          {funnel.map((f, i) => (
            <div key={f.status} className="flex items-center gap-1">
              <div className="flex flex-col items-center rounded-lg border bg-muted/40 px-3 py-2 text-center">
                <span className="text-xs text-muted-foreground">{LEAD_STATUS_META[f.status].label}</span>
                <span className="text-lg font-semibold">{formatNumber(f.reached)}</span>
              </div>
              {i < funnel.length - 1 && (
                <div className="flex flex-col items-center px-1 text-xs text-muted-foreground">
                  <span>→</span>
                  {funnel[i + 1].conversion !== null && <span>{formatPercent(funnel[i + 1].conversion!)}</span>}
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {columns.map((col) => (
          <div key={col.status} className="flex w-64 shrink-0 flex-col gap-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-sm font-medium">{LEAD_STATUS_META[col.status].label}</span>
              <Badge variant="secondary">{col.count}</Badge>
            </div>
            <div className="flex flex-col gap-2">
              {col.leads.map((lead) => (
                <Link key={lead.id} href={`/leads/${lead.id}`}>
                  <Card className="transition-shadow hover:shadow-md">
                    <CardContent className="flex flex-col gap-1 py-3">
                      <span className="text-sm font-medium">{lead.name}</span>
                      <span className="text-xs text-muted-foreground">{lead.mobile}</span>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">{lead.assignedTo?.name ?? "Unassigned"}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {lead.score}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
              {col.count > col.leads.length && (
                <span className="px-1 text-xs text-muted-foreground">+{col.count - col.leads.length} more</span>
              )}
              {col.count === 0 && <span className="px-1 text-xs text-muted-foreground">No leads</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
