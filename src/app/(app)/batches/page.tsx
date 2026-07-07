import Link from "next/link";
import { Users, GraduationCap } from "lucide-react";

import { requireUser } from "@/lib/session";
import { getBatches } from "@/lib/queries/batches";
import { formatPercent } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default async function BatchesPage() {
  const user = await requireUser();
  const batches = await getBatches(user.organizationId);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold">Batches</h1>
        <p className="text-sm text-muted-foreground">{batches.length} active & past batches</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {batches.length === 0 && (
          <Card className="md:col-span-2 xl:col-span-3">
            <CardContent className="py-10 text-center text-muted-foreground">No batches yet.</CardContent>
          </Card>
        )}
        {batches.map((b) => (
          <Card key={b.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base">
                  <Link href={`/batches/${b.id}`} className="hover:underline">
                    {b.name}
                  </Link>
                </CardTitle>
                <Badge variant="outline">{b.course?.tier ?? "—"}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {b.trainer?.name ?? "No trainer"} ·{" "}
                {b.startDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                {b.endDate ? ` – ${b.endDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}` : ""}
              </p>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <Users className="size-3.5 text-muted-foreground" /> {b.studentCount} students
                </span>
                <span className="flex items-center gap-1">
                  <GraduationCap className="size-3.5 text-muted-foreground" /> {b.completed} completed
                </span>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                  <span>Avg progress</span>
                  <span>{formatPercent(b.avgProgress, 0)}</span>
                </div>
                <Progress value={b.avgProgress} />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                  <span>Avg attendance</span>
                  <span>{formatPercent(b.avgAttendance, 0)}</span>
                </div>
                <Progress value={b.avgAttendance} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
