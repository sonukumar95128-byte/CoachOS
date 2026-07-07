import { notFound } from "next/navigation";
import Link from "next/link";

import { requireUser } from "@/lib/session";
import { getWebinarDetail } from "@/lib/queries/webinars";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default async function WebinarDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const webinar = await getWebinarDetail(user.organizationId, id);
  if (!webinar) notFound();

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{webinar.name}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {webinar.date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · Hosted by{" "}
            {webinar.coach?.name ?? "Unassigned"}
          </p>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4 text-sm">
          {webinar.zoomLink && (
            <a href={webinar.zoomLink} target="_blank" className="text-primary hover:underline">
              Zoom link
            </a>
          )}
          {webinar.meetLink && (
            <a href={webinar.meetLink} target="_blank" className="text-primary hover:underline">
              Google Meet link
            </a>
          )}
          <span className="text-muted-foreground">Capacity: {webinar.capacity ?? "Unlimited"}</span>
        </CardContent>
      </Card>

      <Card className="overflow-hidden py-0">
        <div className="border-b px-5 py-3">
          <span className="text-sm font-medium">Registrations ({webinar.registrations.length})</span>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Watch time</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {webinar.registrations.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  No registrations yet.
                </TableCell>
              </TableRow>
            )}
            {webinar.registrations.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <Link href={`/leads/${r.lead.id}`} className="font-medium hover:underline">
                    {r.lead.name}
                  </Link>
                </TableCell>
                <TableCell className="text-sm">{r.lead.mobile}</TableCell>
                <TableCell className="text-sm">{r.watchTimeMinutes ?? 0} min</TableCell>
                <TableCell>
                  <Badge variant={r.attended ? "success" : "outline"}>
                    {r.attended ? "Attended" : r.watchedReplay ? "Watched replay" : "No show"}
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
