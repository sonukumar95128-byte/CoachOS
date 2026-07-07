import Link from "next/link";
import { Download } from "lucide-react";

import { requireUser } from "@/lib/session";
import { getLeads, getAssignableUsers } from "@/lib/queries/leads";
import { formatNumber, initials } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { LeadStatusBadge } from "@/components/leads/lead-status-badge";
import { NewLeadDialog } from "./new-lead-dialog";
import { ImportCsvDialog } from "./import-csv-dialog";
import { LeadsFilters } from "./leads-filters";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  const user = await requireUser();
  const { search, status, page } = await searchParams;

  const [{ leads, total, pageCount, page: currentPage }, assignableUsers] = await Promise.all([
    getLeads(user.organizationId, { search, status, page: Number(page) || 1 }),
    getAssignableUsers(user.organizationId),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Leads</h1>
          <p className="text-sm text-muted-foreground">{formatNumber(total)} total leads</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" asChild>
            <a href="/api/leads/export">
              <Download className="size-4" />
              Export CSV
            </a>
          </Button>
          <ImportCsvDialog />
          <NewLeadDialog assignableUsers={assignableUsers} />
        </div>
      </div>

      <LeadsFilters />

      <Card className="overflow-hidden py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assigned</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No leads found.
                </TableCell>
              </TableRow>
            )}
            {leads.map((lead) => (
              <TableRow key={lead.id} className="cursor-pointer">
                <TableCell>
                  <Link href={`/leads/${lead.id}`} className="font-medium hover:underline">
                    {lead.name}
                  </Link>
                  {lead.isDuplicate && (
                    <span className="ml-2 text-xs text-warning">duplicate</span>
                  )}
                  {lead.city && <div className="text-xs text-muted-foreground">{lead.city}</div>}
                </TableCell>
                <TableCell>
                  <div className="text-sm">{lead.mobile}</div>
                  {lead.email && <div className="text-xs text-muted-foreground">{lead.email}</div>}
                </TableCell>
                <TableCell className="text-sm">{lead.source ?? "—"}</TableCell>
                <TableCell>
                  <LeadStatusBadge status={lead.status} />
                </TableCell>
                <TableCell>
                  {lead.assignedTo ? (
                    <div className="flex items-center gap-1.5">
                      <Avatar className="size-6">
                        <AvatarFallback className="text-[10px]">{initials(lead.assignedTo.name)}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{lead.assignedTo.name}</span>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">Unassigned</span>
                  )}
                </TableCell>
                <TableCell className="text-sm tabular-nums">{lead.score}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {lead.createdAt.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {pageCount > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/leads?${new URLSearchParams({ ...(search ? { search } : {}), ...(status ? { status } : {}), page: String(p) }).toString()}`}
              className={`flex size-7 items-center justify-center rounded-md text-xs ${
                p === currentPage ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
              }`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
