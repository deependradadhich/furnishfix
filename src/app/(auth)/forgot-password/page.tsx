import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export const metadata: Metadata = { title: "Reset password — FurnishFix" };

export default function ForgotPasswordPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h1 className="text-h2 font-semibold text-ink">Forgot your password?</h1>
        <p className="mt-1 text-small text-ink-muted">
          We&apos;ll email you a link to reset it
        </p>
      </div>
      <ForgotPasswordForm />
    </div>
  );
}
