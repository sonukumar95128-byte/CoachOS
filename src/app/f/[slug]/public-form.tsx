"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitPublicForm } from "@/app/(app)/forms/actions";

type Field = { id: string; label: string; fieldKey: string; type: string; required: boolean };

export function PublicForm({ slug, fields }: { slug: string; fields: Field[] }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ thankYouTitle: string; thankYouBody: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (result) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center">
        <h2 className="text-xl font-semibold">{result.thankYouTitle}</h2>
        <p className="text-muted-foreground">{result.thankYouBody}</p>
      </div>
    );
  }

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          try {
            const res = await submitPublicForm(slug, formData);
            setResult(res);
          } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong");
          }
        });
      }}
      className="flex flex-col gap-4"
    >
      {fields.map((field) => (
        <div key={field.id} className="flex flex-col gap-1.5">
          <Label htmlFor={field.fieldKey}>
            {field.label} {field.required && <span className="text-destructive">*</span>}
          </Label>
          <Input
            id={field.fieldKey}
            name={field.fieldKey}
            type={field.type === "EMAIL" ? "email" : field.type === "PHONE" ? "tel" : "text"}
            required={field.required}
          />
        </div>
      ))}
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending} className="mt-2">
        {pending ? "Submitting..." : "Submit"}
      </Button>
    </form>
  );
}
