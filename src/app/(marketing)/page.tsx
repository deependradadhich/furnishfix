import Link from "next/link";
import { ArrowRight, FolderKanban, DoorOpen, ListChecks, FileText, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const FEATURES = [
  {
    icon: FolderKanban,
    title: "Projects",
    description: "Track every project's stage, client, and budget from one dashboard.",
  },
  {
    icon: DoorOpen,
    title: "Rooms",
    description: "Break each project down by room so progress is always clear.",
  },
  {
    icon: ListChecks,
    title: "Tasks",
    description: "Assign work, set priorities and due dates, and never lose a thread.",
  },
  {
    icon: FileText,
    title: "Files",
    description: "Site photos, drawings, and documents — organized and searchable.",
  },
  {
    icon: Users,
    title: "Team & Clients",
    description: "Bring designers, contractors, and clients into one shared workspace.",
  },
  {
    icon: Sparkles,
    title: "Built for scale",
    description: "A modular foundation ready for moodboards, quotations, and more.",
  },
];

export default function MarketingHomePage() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-badge bg-primary-soft px-3 py-1 text-small font-medium text-primary">
          Now in Foundation
        </span>
        <h1 className="mx-auto mt-5 max-w-3xl text-display font-bold text-ink">
          Run interior design projects without losing the details
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-h4 font-normal text-ink-muted">
          FurnishFix keeps projects, rooms, tasks, and files in one place — for designers,
          contractors, and the clients they work with.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/request-demo">
              Request a Demo
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild variant="secondary" size="lg">
            <Link href="/pricing">See Pricing</Link>
          </Button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="p-6">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <feature.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-h4 font-semibold text-ink">{feature.title}</h3>
              <p className="mt-1.5 text-small text-ink-muted">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
