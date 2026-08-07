import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpForm } from "@/features/auth/components/sign-up-form";

export const metadata: Metadata = { title: "Create account — FurnishFix" };

export default function SignUpPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-h2 font-semibold text-ink">Create your account</h1>
        <p className="mt-1 text-small text-ink-muted">
          Sign up to accept an invitation from your company or client
        </p>
      </div>
      <Suspense>
        <SignUpForm />
      </Suspense>
    </div>
  );
}
