import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
            C
          </div>
          <h1 className="text-xl font-semibold">Sign in to CoachOS</h1>
          <p className="text-sm text-muted-foreground">
            Manage your leads, webinars, and students in one place.
          </p>
        </div>
        <LoginForm callbackUrl={callbackUrl ?? "/dashboard"} />
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Demo credentials — coach@coachos.dev / password123
        </p>
      </div>
    </div>
  );
}
