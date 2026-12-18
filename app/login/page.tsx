import { Suspense } from "react";
import { LoginForm } from "@/features/auth/login-form";

function LoginSkeleton() {
  return (
    <div className="mx-auto max-w-md rounded-lg border border-border bg-surface p-6">
      <div className="h-5 w-28 animate-pulse rounded bg-raised" />
      <div className="mt-3 h-7 w-48 animate-pulse rounded bg-raised" />
      <div className="mt-5 h-10 w-full animate-pulse rounded-md bg-raised" />
      <div className="mt-4 h-10 w-full animate-pulse rounded-md bg-raised" />
      <div className="mt-4 h-10 w-full animate-pulse rounded-md bg-raised" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 sm:py-12">
      <Suspense fallback={<LoginSkeleton />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
