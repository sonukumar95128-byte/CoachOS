"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addTagToLead } from "../actions";

export function AddTagForm({ leadId }: { leadId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={(formData) => {
        const name = String(formData.get("tag") ?? "").trim();
        if (!name) return;
        startTransition(async () => {
          await addTagToLead(leadId, name);
          formRef.current?.reset();
          router.refresh();
        });
      }}
      className="flex items-center gap-1.5"
    >
      <Input name="tag" placeholder="Add tag" className="h-7 w-28 text-xs" />
      <Button type="submit" size="icon" variant="outline" className="size-7" disabled={pending}>
        <Plus className="size-3.5" />
      </Button>
    </form>
  );
}
