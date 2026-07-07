import { notFound } from "next/navigation";
import { Phone, MessageCircle, Mail, MapPin, Briefcase } from "lucide-react";

import { requireUser } from "@/lib/session";
import { getLeadById, getAssignableUsers } from "@/lib/queries/leads";
import { formatCurrency, initials } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CALL_OUTCOME_LABELS } from "@/lib/lead-status";
import { StatusSelect } from "./status-select";
import { AssignSelect } from "./assign-select";
import { NoteForm } from "./note-form";
import { AddTagForm } from "./add-tag-form";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const [lead, assignableUsers] = await Promise.all([
    getLeadById(user.organizationId, id),
    getAssignableUsers(user.organizationId),
  ]);

  if (!lead) notFound();

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardContent className="flex flex-wrap items-start justify-between gap-4 pt-5">
          <div className="flex items-start gap-3">
            <Avatar className="size-12">
              <AvatarFallback className="bg-primary/10 text-primary text-base">{initials(lead.name)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold">{lead.name}</h1>
                {lead.isDuplicate && <Badge variant="warning">Duplicate</Badge>}
              </div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Phone className="size-3.5" /> {lead.mobile}
                </span>
                {lead.whatsapp && (
                  <span className="flex items-center gap-1">
                    <MessageCircle className="size-3.5" /> {lead.whatsapp}
                  </span>
                )}
                {lead.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="size-3.5" /> {lead.email}
                  </span>
                )}
                {lead.city && (
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5" /> {lead.city}, {lead.state}
                  </span>
                )}
                {lead.occupation && (
                  <span className="flex items-center gap-1">
                    <Briefcase className="size-3.5" /> {lead.occupation}
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {lead.tags.map((t) => (
                  <Badge key={t.tagId} variant="outline" style={{ borderColor: t.tag.color, color: t.tag.color }}>
                    {t.tag.name}
                  </Badge>
                ))}
                <AddTagForm leadId={lead.id} />
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <StatusSelect leadId={lead.id} status={lead.status} />
            <AssignSelect leadId={lead.id} assignedToId={lead.assignedToId} users={assignableUsers} />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Tabs defaultValue="timeline">
            <TabsList>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="notes">Notes ({lead.notes.length})</TabsTrigger>
              <TabsTrigger value="calls">Calls ({lead.calls.length})</TabsTrigger>
              <TabsTrigger value="payments">Payments ({lead.payments.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="timeline" className="mt-3">
              <Card>
                <CardContent className="pt-5">
                  {lead.activities.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No activity yet.</p>
                  ) : (
                    <ol className="flex flex-col gap-4">
                      {lead.activities.map((a) => (
                        <li key={a.id} className="flex gap-3 border-l-2 border-border pl-4">
                          <div className="flex flex-col">
                            <span className="text-sm">{a.message}</span>
                            <span className="text-xs text-muted-foreground">
                              {a.actor?.name ?? "System"} ·{" "}
                              {a.createdAt.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes" className="mt-3 flex flex-col gap-3">
              <NoteForm leadId={lead.id} />
              <div className="flex flex-col gap-2">
                {lead.notes.map((n) => (
                  <Card key={n.id}>
                    <CardContent className="pt-4 pb-3">
                      <p className="text-sm">{n.body}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {n.author?.name ?? "Unknown"} ·{" "}
                        {n.createdAt.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="calls" className="mt-3">
              <Card>
                <CardContent className="pt-5">
                  {lead.calls.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No calls logged yet.</p>
                  ) : (
                    <div className="flex flex-col divide-y">
                      {lead.calls.map((c) => (
                        <div key={c.id} className="flex items-center justify-between py-2.5">
                          <div>
                            <Badge variant="secondary">{CALL_OUTCOME_LABELS[c.outcome]}</Badge>
                            {c.notes && <p className="mt-1 text-sm text-muted-foreground">{c.notes}</p>}
                          </div>
                          <div className="text-right text-xs text-muted-foreground">
                            <div>{c.caller.name}</div>
                            <div>{c.createdAt.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments" className="mt-3">
              <Card>
                <CardContent className="pt-5">
                  {lead.payments.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No payments yet.</p>
                  ) : (
                    <div className="flex flex-col divide-y">
                      {lead.payments.map((p) => (
                        <div key={p.id} className="flex items-center justify-between py-2.5">
                          <div>
                            <Badge variant="success">{p.tier.replace("_", " ")}</Badge>
                            <p className="mt-1 text-xs text-muted-foreground">
                              via {p.provider} · {p.paidAt.toLocaleDateString("en-IN")}
                            </p>
                          </div>
                          <span className="font-medium">{formatCurrency(Number(p.amount))}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Attribution</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-1.5 text-sm">
              <Row label="Source" value={lead.source} />
              <Row label="Campaign" value={lead.campaign} />
              <Row label="Ad Set" value={lead.adSet} />
              <Row label="UTM Source" value={lead.utmSource} />
              <Row label="UTM Medium" value={lead.utmMedium} />
              <Row label="UTM Campaign" value={lead.utmCampaign} />
              <Row label="Lead score" value={String(lead.score)} />
            </CardContent>
          </Card>

          {lead.registrations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Webinar registrations</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {lead.registrations.map((r) => (
                  <div key={r.id} className="flex items-center justify-between text-sm">
                    <span>{r.webinar.name}</span>
                    <Badge variant={r.attended ? "success" : "outline"}>
                      {r.attended ? "Attended" : "Registered"}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {lead.batchStudent && (
            <Card>
              <CardHeader>
                <CardTitle>Batch</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1.5 text-sm">
                <Row label="Batch" value={lead.batchStudent.batch.name} />
                <Row label="Progress" value={`${lead.batchStudent.progressPercent}%`} />
                <Row label="Attendance" value={`${lead.batchStudent.attendancePercent}%`} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value || "—"}</span>
    </div>
  );
}
