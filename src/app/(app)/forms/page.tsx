import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { NewFormDialog } from "./new-form-dialog";
import { CopyLinkButton } from "./copy-link-button";

export default async function FormsPage() {
  const user = await requireUser();
  const forms = await prisma.form.findMany({
    where: { organizationId: user.organizationId },
    include: { _count: { select: { submissions: true, fields: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Form builder</h1>
          <p className="text-sm text-muted-foreground">Every submission automatically creates a lead</p>
        </div>
        <NewFormDialog />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {forms.length === 0 && (
          <Card className="md:col-span-2 xl:col-span-3">
            <CardContent className="py-10 text-center text-muted-foreground">No forms yet.</CardContent>
          </Card>
        )}
        {forms.map((f) => (
          <Card key={f.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{f.name}</CardTitle>
                <Badge variant={f.isActive ? "success" : "outline"}>{f.isActive ? "Active" : "Paused"}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">/f/{f.slug}</p>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {f._count.fields} fields · {f._count.submissions} submissions
              </div>
              <CopyLinkButton slug={f.slug} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
