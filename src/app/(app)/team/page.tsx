import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { initials } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/permissions";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { InviteDialog } from "./invite-dialog";
import { UserActiveSwitch } from "./user-active-switch";

export default async function TeamPage() {
  const user = await requireUser();
  const users = await prisma.user.findMany({
    where: { organizationId: user.organizationId },
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { assignedLeads: true, callsMade: true } } },
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Team & Roles</h1>
          <p className="text-sm text-muted-foreground">{users.length} team members</p>
        </div>
        <InviteDialog />
      </div>

      <Card className="overflow-hidden py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Assigned leads</TableHead>
              <TableHead>Calls made</TableHead>
              <TableHead>Active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs">{initials(u.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium">{u.name}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{ROLE_LABELS[u.role] ?? u.role}</Badge>
                </TableCell>
                <TableCell className="text-sm">{u._count.assignedLeads}</TableCell>
                <TableCell className="text-sm">{u._count.callsMade}</TableCell>
                <TableCell>
                  <UserActiveSwitch userId={u.id} active={u.active} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
