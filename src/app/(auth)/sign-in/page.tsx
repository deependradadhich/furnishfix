import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "@/features/auth/components/sign-in-form";

export const metadata: Metadata = { title: "Sign in — FurnishFix" };

export default function SignInPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-h2 font-semibold text-ink">Welcome back</h1>
        <p className="mt-1 text-small text-ink-muted">Sign in to your FurnishFix workspace</p>
      </div>
      <Suspense>
        <SignInForm />
      </Suspense>
    </div>
  );
}
