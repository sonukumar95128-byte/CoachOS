import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PublicForm } from "./public-form";

export default async function PublicFormPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const form = await prisma.form.findFirst({
    where: { slug, isActive: true },
    include: { fields: { orderBy: { order: "asc" } } },
  });

  if (!form) notFound();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl">{form.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <PublicForm slug={form.slug} fields={form.fields} />
        </CardContent>
      </Card>
    </div>
  );
}
