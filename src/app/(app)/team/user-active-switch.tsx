"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { Switch } from "@/components/ui/switch";
import { toggleUserActive } from "./actions";

export function UserActiveSwitch({ userId, active }: { userId: string; active: boolean }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <Switch
      checked={active}
      disabled={pending}
      onCheckedChange={(checked) => {
        startTransition(async () => {
          await toggleUserActive(userId, checked);
          router.refresh();
        });
      }}
    />
  );
}
