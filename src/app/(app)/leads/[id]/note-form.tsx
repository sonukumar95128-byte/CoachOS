"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addLeadNote } from "../actions";

export function NoteForm({ leadId }: { leadId: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={(formData) => {
        startTransition(async () => {
          await addLeadNote(leadId, formData);
          formRef.current?.reset();
          router.refresh();
        });
      }}
      className="flex flex-col gap-2"
    >
      <Textarea name="body" placeholder="Add a note about this lead..." required />
      <Button type="submit" size="sm" className="self-end" disabled={pending}>
        {pending ? "Saving..." : "Add note"}
      </Button>
    </form>
  );
}
