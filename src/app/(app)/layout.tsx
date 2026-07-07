import { requireUser } from "@/lib/session";
import { modulesForRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/app-shell/sidebar";
import { Topbar } from "@/components/app-shell/topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const org = await prisma.organization.findUnique({ where: { id: user.organizationId } });
  const allowedModules = modulesForRole(user.role);

  return (
    <div className="flex h-dvh w-full overflow-hidden">
      <Sidebar orgName={org?.name ?? "CoachOS"} allowedModules={allowedModules} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          orgName={org?.name ?? "CoachOS"}
          allowedModules={allowedModules}
          user={{ name: user.name ?? "User", email: user.email ?? "", role: user.role }}
        />
        <main className="flex-1 overflow-y-auto bg-muted/30 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
