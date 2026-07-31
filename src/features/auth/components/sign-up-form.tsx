"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signUp } from "@/lib/auth-client";
import { signUpSchema } from "@/features/auth/validations/sign-up";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const result = signUpSchema.safeParse(values);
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

    const { error } = await signUp.email({
      name: result.data.name,
      email: result.data.email,
      password: result.data.password,
    });

    setLoading(false);
    if (error) {
      setFormError(error.message ?? "Something went wrong. Please try again.");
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
        <Label htmlFor="name">Full name</Label>
        <Input
          id="name"
          autoComplete="name"
          value={values.name}
          invalid={!!errors.name}
          onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
          placeholder="Priya Sharma"
        />
        {errors.name && <p className="text-small text-danger">{errors.name}</p>}
      </div>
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
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          invalid={!!errors.password}
          onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
          placeholder="At least 8 characters"
        />
        {errors.password && <p className="text-small text-danger">{errors.password}</p>}
      </div>
      <Button type="submit" loading={loading} className="mt-2 w-full">
        Create account
      </Button>
      <p className="text-center text-small text-ink-muted">
        Already have an account?{" "}
        <Link
          href={redirectTo !== "/dashboard" ? `/sign-in?redirect=${encodeURIComponent(redirectTo)}` : "/sign-in"}
          className="font-medium text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
