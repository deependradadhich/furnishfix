import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Pricing — FurnishFix" };

const PLANS = [
  {
    name: "Starter",
    price: "Free",
    description: "For solo designers getting organized.",
    features: ["Up to 3 active projects", "Unlimited tasks", "1 GB file storage", "Email support"],
    highlighted: false,
  },
  {
    name: "Studio",
    price: "₹2,499",
    period: "/month",
    description: "For growing design studios and small teams.",
    features: [
      "Unlimited projects",
      "Unlimited team members",
      "50 GB file storage",
      "Client collaboration",
      "Priority support",
    ],
    highlighted: true,
  },
  {
    name: "Agency",
    price: "Custom",
    description: "For agencies managing many projects and clients.",
    features: [
      "Everything in Studio",
      "Unlimited file storage",
      "Custom roles & permissions",
      "Dedicated onboarding",
    ],
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <div className="text-center">
        <h1 className="text-h1 font-bold text-ink">Simple, transparent pricing</h1>
        <p className="mt-2 text-body text-ink-muted">
          Start free. Upgrade when your studio grows.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {PLANS.map((plan) => (
          <Card
            key={plan.name}
            className={cn(
              "flex flex-col gap-5 p-6",
              plan.highlighted && "border-primary shadow-elevated",
            )}
          >
            <div>
              <h2 className="text-h3 font-semibold text-ink">{plan.name}</h2>
              <p className="mt-1 text-small text-ink-muted">{plan.description}</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-h1 font-bold text-ink">{plan.price}</span>
              {plan.period && <span className="text-small text-ink-muted">{plan.period}</span>}
            </div>
            <ul className="flex flex-1 flex-col gap-2.5">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-small text-ink-secondary">
                  <Check className="size-4 shrink-0 text-success" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button asChild variant={plan.highlighted ? "primary" : "secondary"}>
              <Link href="/request-demo">Request a Demo</Link>
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
