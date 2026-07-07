"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { assignLead } from "../actions";

export function AssignSelect({
  leadId,
  assignedToId,
  users,
}: {
  leadId: string;
  assignedToId: string | null;
  users: { id: string; name: string }[];
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <Select
      value={assignedToId ?? undefined}
      disabled={pending}
      onValueChange={(value) => {
        startTransition(async () => {
          await assignLead(leadId, value);
          toast.success("Lead reassigned");
          router.refresh();
        });
      }}
    >
      <SelectTrigger className="w-48">
        <SelectValue placeholder="Unassigned" />
      </SelectTrigger>
      <SelectContent>
        {users.map((u) => (
          <SelectItem key={u.id} value={u.id}>
            {u.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
