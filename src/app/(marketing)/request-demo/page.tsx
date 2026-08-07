import type { Metadata } from "next";
import { RequestDemoForm } from "@/features/demo-requests/components/request-demo-form";

export const metadata: Metadata = { title: "Request a Demo — FurnishFix" };

export default function RequestDemoPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <div className="mb-10 text-center">
        <h1 className="text-h1 font-bold text-ink">Request a Demo</h1>
        <p className="mt-2 text-body text-ink-muted">
          Tell us about your studio and we&apos;ll set up a walkthrough tailored to your team.
        </p>
      </div>
      <RequestDemoForm />
    </div>
  );
}
