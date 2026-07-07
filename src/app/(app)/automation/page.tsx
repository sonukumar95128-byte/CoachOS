import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AutomationSwitch } from "./automation-switch";
import { NewAutomationDialog } from "./new-automation-dialog";

const CHANNEL_ICONS: Record<string, string> = { WHATSAPP: "💬", EMAIL: "✉️", SMS: "📱" };

export default async function AutomationPage() {
  const user = await requireUser();
  const rules = await prisma.automationRule.findMany({
    where: { organizationId: user.organizationId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Automation</h1>
          <p className="text-sm text-muted-foreground">WhatsApp, email & SMS triggers</p>
        </div>
        <NewAutomationDialog />
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {rules.length === 0 && (
          <Card className="md:col-span-2">
            <CardContent className="py-10 text-center text-muted-foreground">No automation rules yet.</CardContent>
          </Card>
        )}
        {rules.map((rule) => (
          <Card key={rule.id}>
            <CardContent className="flex flex-col gap-2 pt-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span>{CHANNEL_ICONS[rule.channel]}</span>
                  <span className="font-medium">{rule.name}</span>
                </div>
                <AutomationSwitch id={rule.id} isActive={rule.isActive} />
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{rule.trigger.replaceAll("_", " ")}</Badge>
                <Badge variant="secondary">{rule.channel}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{rule.template}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
