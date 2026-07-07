import Link from "next/link";
import { Video, Users, Calendar } from "lucide-react";

import { requireUser } from "@/lib/session";
import { getWebinars } from "@/lib/queries/webinars";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NewWebinarDialog } from "./new-webinar-dialog";

export default async function WebinarsPage() {
  const user = await requireUser();
  const webinars = await getWebinars(user.organizationId);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Webinars</h1>
          <p className="text-sm text-muted-foreground">{webinars.length} webinars scheduled</p>
        </div>
        <NewWebinarDialog />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {webinars.length === 0 && (
          <Card className="md:col-span-2 xl:col-span-3">
            <CardContent className="py-10 text-center text-muted-foreground">
              No webinars yet. Create your first one.
            </CardContent>
          </Card>
        )}
        {webinars.map((w) => (
          <Card key={w.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">
                  <Link href={`/webinars/${w.id}`} className="hover:underline">
                    {w.name}
                  </Link>
                </CardTitle>
                <Badge variant="outline">{w.language}</Badge>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="size-3.5" />
                {w.date.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                <span>· {w.coachName}</span>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 text-sm">
              <Stat icon={Users} label="Registrations" value={formatNumber(w.registrations)} />
              <Stat icon={Video} label="Attended" value={formatNumber(w.attended)} />
              <div>
                <div className="text-xs text-muted-foreground">Attendance %</div>
                <div className="font-medium">{formatPercent(w.attendancePercent)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">No-show %</div>
                <div className="font-medium">{formatPercent(w.noShowPercent)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Revenue</div>
                <div className="font-medium">{formatCurrency(w.revenue)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Conversion %</div>
                <div className="font-medium">{formatPercent(w.conversionPercent)}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <Icon className="size-3" />
        {label}
      </div>
      <div className="font-medium">{value}</div>
    </div>
  );
}
