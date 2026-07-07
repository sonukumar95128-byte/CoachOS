import Link from "next/link";
import { Phone, MessageCircle, MessageSquare } from "lucide-react";

import { requireUser } from "@/lib/session";
import { getCallQueue } from "@/lib/queries/calling";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LeadStatusBadge } from "@/components/leads/lead-status-badge";
import { CALL_OUTCOME_LABELS } from "@/lib/lead-status";
import { LogCallDialog } from "./log-call-dialog";

function waLink(mobile: string) {
  const digits = mobile.replace(/\D/g, "");
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${withCountry}`;
}

export default async function CallingPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const user = await requireUser();
  const { scope } = await searchParams;
  const mineOnly = scope !== "all";
  const leads = await getCallQueue(user.organizationId, user.id, user.role, mineOnly);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Calling dashboard</h1>
          <p className="text-sm text-muted-foreground">{leads.length} leads in queue</p>
        </div>
        {["COACH", "SUPER_ADMIN", "SALES_MANAGER"].includes(user.role) && (
          <div className="inline-flex rounded-lg border bg-card p-0.5 text-xs">
            <Link
              href="/calling?scope=mine"
              className={`rounded-md px-3 py-1.5 font-medium ${mineOnly ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              My queue
            </Link>
            <Link
              href="/calling?scope=all"
              className={`rounded-md px-3 py-1.5 font-medium ${!mineOnly ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              All leads
            </Link>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {leads.length === 0 && (
          <Card className="sm:col-span-2 xl:col-span-3">
            <CardContent className="py-10 text-center text-muted-foreground">Queue is empty. Nice work!</CardContent>
          </Card>
        )}
        {leads.map((lead) => (
          <Card key={lead.id}>
            <CardContent className="flex flex-col gap-3 pt-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link href={`/leads/${lead.id}`} className="font-medium hover:underline">
                    {lead.name}
                  </Link>
                  <div className="text-xs text-muted-foreground">
                    {lead.city ?? "—"} · Registered{" "}
                    {lead.registeredAt.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                  </div>
                </div>
                <LeadStatusBadge status={lead.status} />
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" asChild className="flex-1">
                  <a href={`tel:${lead.mobile}`}>
                    <Phone className="size-4" />
                    Call
                  </a>
                </Button>
                <Button size="sm" variant="secondary" asChild className="flex-1">
                  <a href={waLink(lead.whatsapp ?? lead.mobile)} target="_blank">
                    <MessageCircle className="size-4" />
                    WhatsApp
                  </a>
                </Button>
                <Button size="sm" variant="secondary" asChild className="flex-1">
                  <a href={`sms:${lead.mobile}`}>
                    <MessageSquare className="size-4" />
                    SMS
                  </a>
                </Button>
              </div>

              {lead.calls.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {lead.calls.map((c) => (
                    <Badge key={c.id} variant="outline" className="text-[10px]">
                      {CALL_OUTCOME_LABELS[c.outcome]}
                    </Badge>
                  ))}
                  <span className="text-xs text-muted-foreground">({lead._count.calls} total)</span>
                </div>
              )}

              <LogCallDialog leadId={lead.id} leadName={lead.name} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
