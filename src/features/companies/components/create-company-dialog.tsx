"use client";

import { useState, type FormEvent } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { createCompanyAction } from "@/features/companies/actions/manage-company";
import { toast } from "@/stores/toast-store";

interface FormValues {
  name: string;
  code: string;
  plan: "STARTER" | "STUDIO" | "AGENCY";
  trialDays: string;
  companyAdminEmail: string;
}

const PLAN_LABEL: Record<FormValues["plan"], string> = {
  STARTER: "Starter",
  STUDIO: "Studio",
  AGENCY: "Agency",
};

export interface CompanyPrefill {
  name?: string;
  email?: string;
  demoRequestId?: string;
}

function emptyValues(prefill?: CompanyPrefill): FormValues {
  return {
    name: prefill?.name ?? "",
    code: "",
    plan: "STUDIO",
    trialDays: "14",
    companyAdminEmail: prefill?.email ?? "",
  };
}

export function CreateCompanyDialog({
  open,
  onOpenChange,
  prefill,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefill?: CompanyPrefill;
}) {
  const [values, setValues] = useState<FormValues>(() => emptyValues(prefill));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function update<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function reset() {
    setValues(emptyValues(prefill));
    setError(null);
    setInviteUrl(null);
    setCopied(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await createCompanyAction({
        name: values.name,
        code: values.code || undefined,
        plan: values.plan,
        trialDays: values.trialDays === "" ? undefined : Number(values.trialDays),
        companyAdminEmail: values.companyAdminEmail,
        demoRequestId: prefill?.demoRequestId,
      });
      setInviteUrl(result.inviteUrl);
      toast.success("Company created");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't create company");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Company</DialogTitle>
          <DialogDescription>
            Provisions a new company workspace and invites its first Company Admin.
          </DialogDescription>
        </DialogHeader>

        {inviteUrl ? (
          <div className="flex flex-col gap-3">
            <p className="text-small text-ink-secondary">
              Share this link with{" "}
              <span className="font-medium">{values.companyAdminEmail}</span> to complete setup:
            </p>
            <div className="flex items-center gap-2 rounded-input border border-border bg-background px-3 py-2">
              <span className="flex-1 truncate text-small text-ink">{inviteUrl}</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(inviteUrl);
                  setCopied(true);
                  toast.success("Invite link copied");
                }}
                className="text-ink-muted hover:text-ink"
              >
                {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
              </button>
            </div>
            <Button variant="secondary" onClick={() => onOpenChange(false)} className="mt-2">
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>
            )}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="company-name">Company Name</Label>
              <Input
                id="company-name"
                required
                value={values.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="e.g. Verma Design Studio"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="company-code">Company Code</Label>
                <Input
                  id="company-code"
                  value={values.code}
                  onChange={(e) => update("code", e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Plan</Label>
                <Select value={values.plan} onValueChange={(v) => update("plan", v as FormValues["plan"])}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(PLAN_LABEL) as FormValues["plan"][]).map((plan) => (
                      <SelectItem key={plan} value={plan}>
                        {PLAN_LABEL[plan]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="company-admin-email">Company Admin Email</Label>
              <Input
                id="company-admin-email"
                type="email"
                required
                value={values.companyAdminEmail}
                onChange={(e) => update("companyAdminEmail", e.target.value)}
                placeholder="admin@company.com"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="company-trial-days">Trial Period (days)</Label>
              <Input
                id="company-trial-days"
                type="number"
                min={0}
                max={365}
                value={values.trialDays}
                onChange={(e) => update("trialDays", e.target.value)}
              />
              <p className="text-small text-ink-muted">Set to 0 to start on a paid subscription immediately.</p>
            </div>
            <Button type="submit" loading={loading} className="mt-1">
              Create Company
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
