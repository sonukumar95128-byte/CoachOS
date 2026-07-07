import { notFound } from "next/navigation";
import Link from "next/link";

import { requireUser } from "@/lib/session";
import { getBatchDetail } from "@/lib/queries/batches";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default async function BatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const batch = await getBatchDetail(user.organizationId, id);
  if (!batch) notFound();

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{batch.name}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {batch.course?.name} ({batch.course?.tier}) · Trainer: {batch.trainer?.name ?? "Unassigned"}
          </p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4 text-sm">
          {batch.whatsappGroup && (
            <a href={batch.whatsappGroup} target="_blank" className="text-primary hover:underline">
              WhatsApp group
            </a>
          )}
          {batch.zoomLink && (
            <a href={batch.zoomLink} target="_blank" className="text-primary hover:underline">
              Zoom link
            </a>
          )}
          <span className="text-muted-foreground">{batch.assignments.length} assignments</span>
        </CardContent>
      </Card>

      <Card className="overflow-hidden py-0">
        <div className="border-b px-5 py-3">
          <span className="text-sm font-medium">Students ({batch.students.length})</span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead>Attendance</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {batch.students.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  No students enrolled yet.
                </TableCell>
              </TableRow>
            )}
            {batch.students.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <Link href={`/leads/${s.lead.id}`} className="font-medium hover:underline">
                    {s.lead.name}
                  </Link>
                </TableCell>
                <TableCell className="w-40">
                  <div className="flex items-center gap-2">
                    <Progress value={s.progressPercent} className="h-1.5 w-24" />
                    <span className="text-xs text-muted-foreground">{s.progressPercent}%</span>
                  </div>
                </TableCell>
                <TableCell className="text-sm">{s.attendancePercent}%</TableCell>
                <TableCell>
                  <Badge variant={s.completed ? "success" : "outline"}>
                    {s.completed ? "Completed" : "In progress"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
