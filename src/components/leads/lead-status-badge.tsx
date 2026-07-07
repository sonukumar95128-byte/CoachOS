import { Badge } from "@/components/ui/badge";
import { LEAD_STATUS_META, type LeadStatusValue } from "@/lib/lead-status";

export function LeadStatusBadge({ status }: { status: LeadStatusValue | string }) {
  const meta = LEAD_STATUS_META[status as LeadStatusValue];
  if (!meta) return <Badge variant="outline">{status}</Badge>;
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
