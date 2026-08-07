"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import { acceptInvitationAction } from "@/features/organizations/actions/accept-invitation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CompanyAdminOnboardingForm({
  token,
  email,
  companyName,
  alreadySignedIn,
}: {
  token: string;
  email: string;
  companyName: string;
  alreadySignedIn: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleActivate() {
    setError(null);
    setLoading(true);
    try {
      await acceptInvitationAction(token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't activate your company");
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    const { error: signUpError } = await signUp.email({ name, email, password });
    if (signUpError) {
      setError(signUpError.message ?? "Couldn't create your account");
      setLoading(false);
      return;
    }
    await handleActivate();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-card border border-border bg-surface p-8 shadow-card">
        <div className="text-center">
          <h1 className="text-h3 font-semibold text-ink">Welcome to FurnishFix</h1>
          <p className="mt-1 text-small text-ink-muted">
            You&apos;ve been invited to set up <span className="font-medium text-ink">{companyName}</span>.
          </p>
        </div>

        {alreadySignedIn ? (
          <div className="mt-6 flex flex-col gap-4">
            {error && (
              <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>
            )}
            <Button onClick={handleActivate} loading={loading} className="w-full">
              Activate {companyName}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            {error && (
              <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>
            )}
            <div className="flex flex-col gap-1.5">
              <Label>Email</Label>
              <Input value={email} readOnly disabled />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                required
              />
            </div>
            <Button type="submit" loading={loading} className="mt-2 w-full">
              Verify account &amp; continue
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
