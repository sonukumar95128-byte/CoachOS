"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { createForm } from "./actions";

export function NewFormDialog() {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        await createForm(formData);
        toast.success("Form created with default fields (name, mobile, WhatsApp, email, city)");
        setOpen(false);
        router.refresh();
      } catch {
        toast.error("Could not create form");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="size-4" />
          New form
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create form</DialogTitle>
          <DialogDescription>
            Starts with standard lead-capture fields. Every submission automatically creates a lead.
          </DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} className="grid gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Form name</Label>
            <Input id="name" name="name" placeholder="Webinar Registration" required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="thankYouTitle">Thank-you title</Label>
            <Input id="thankYouTitle" name="thankYouTitle" defaultValue="Thank you!" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="thankYouBody">Thank-you message</Label>
            <Textarea id="thankYouBody" name="thankYouBody" defaultValue="We'll be in touch shortly." />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="webhookUrl">Webhook URL (optional)</Label>
            <Input id="webhookUrl" name="webhookUrl" placeholder="https://..." />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating..." : "Create form"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
