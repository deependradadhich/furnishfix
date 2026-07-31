"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "@/lib/auth-client";
import { signInSchema } from "@/features/auth/validations/sign-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const result = signInSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        fieldErrors[issue.path[0] as string] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setLoading(true);

    const { error } = await signIn.email({
      email: result.data.email,
      password: result.data.password,
    });

    setLoading(false);
    if (error) {
      setFormError(error.message ?? "Invalid email or password.");
      return;
    }
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {formError && (
        <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">
          {formError}
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          value={values.email}
          invalid={!!errors.email}
          onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
          placeholder="you@example.com"
        />
        {errors.email && <p className="text-small text-danger">{errors.email}</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link href="/forgot-password" className="text-small text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          invalid={!!errors.password}
          onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
          placeholder="Enter your password"
        />
        {errors.password && <p className="text-small text-danger">{errors.password}</p>}
      </div>
      <Button type="submit" loading={loading} className="mt-2 w-full">
        Sign in
      </Button>
      <p className="text-center text-small text-ink-muted">
        Don&apos;t have an account?{" "}
        <Link
          href={redirectTo !== "/dashboard" ? `/sign-up?redirect=${encodeURIComponent(redirectTo)}` : "/sign-up"}
          className="font-medium text-primary hover:underline"
        >
          Create one
        </Link>
      </p>
    </form>
  );
}
