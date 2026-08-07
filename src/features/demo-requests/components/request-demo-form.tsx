"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { submitDemoRequestAction } from "@/features/demo-requests/actions/submit-demo-request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";

interface FormValues {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  companySize: string;
  activeProjectsApprox: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
}

const EMPTY_VALUES: FormValues = {
  companyName: "",
  contactName: "",
  email: "",
  phone: "",
  city: "",
  state: "",
  companySize: "",
  activeProjectsApprox: "",
  preferredDate: "",
  preferredTime: "",
  notes: "",
};

export function RequestDemoForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function update<K extends keyof FormValues>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await submitDemoRequestAction({
        companyName: values.companyName,
        contactName: values.contactName,
        email: values.email,
        phone: values.phone || undefined,
        city: values.city || undefined,
        state: values.state || undefined,
        companySize: values.companySize || undefined,
        activeProjectsApprox: values.activeProjectsApprox || undefined,
        preferredDate: values.preferredDate || undefined,
        preferredTime: values.preferredTime || undefined,
        notes: values.notes || undefined,
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
          <Check className="size-6" />
        </span>
        <h2 className="text-h3 font-semibold text-ink">Thanks — request received</h2>
        <p className="text-body text-ink-muted">
          Our team will reach out to <span className="font-medium text-ink">{values.email}</span> to schedule
          your demo.
        </p>
        <Link href="/" className="text-small font-medium text-primary hover:underline">
          Back to home
        </Link>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-lg p-8">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              required
              value={values.companyName}
              onChange={(e) => update("companyName", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="contactName">Contact Name</Label>
            <Input
              id="contactName"
              required
              value={values.contactName}
              onChange={(e) => update("contactName", e.target.value)}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={values.phone} onChange={(e) => update("phone", e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="city">City</Label>
            <Input id="city" value={values.city} onChange={(e) => update("city", e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="state">State</Label>
            <Input id="state" value={values.state} onChange={(e) => update("state", e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="companySize">Company Size</Label>
            <Input
              id="companySize"
              type="number"
              min={0}
              value={values.companySize}
              onChange={(e) => update("companySize", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="activeProjectsApprox">Active Projects (approx.)</Label>
            <Input
              id="activeProjectsApprox"
              type="number"
              min={0}
              value={values.activeProjectsApprox}
              onChange={(e) => update("activeProjectsApprox", e.target.value)}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="preferredDate">Preferred Date</Label>
            <Input
              id="preferredDate"
              type="date"
              value={values.preferredDate}
              onChange={(e) => update("preferredDate", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="preferredTime">Preferred Time</Label>
            <Input
              id="preferredTime"
              placeholder="e.g. 11:00 AM"
              value={values.preferredTime}
              onChange={(e) => update("preferredTime", e.target.value)}
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="notes">Notes</Label>
          <Textarea
            id="notes"
            placeholder="Tell us a bit about what you're looking for"
            value={values.notes}
            onChange={(e) => update("notes", e.target.value)}
          />
        </div>
        <Button type="submit" loading={loading} className="mt-2 w-full">
          Request a Demo
        </Button>
      </form>
    </Card>
  );
}
