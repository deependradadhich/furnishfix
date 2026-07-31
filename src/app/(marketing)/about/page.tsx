import type { Metadata } from "next";

export const metadata: Metadata = { title: "About — FurnishFix" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-20">
      <h1 className="text-h1 font-bold text-ink">About FurnishFix</h1>
      <div className="mt-6 flex flex-col gap-4 text-body text-ink-secondary">
        <p>
          FurnishFix is project management built specifically for interior design work — where a
          single project spans rooms, materials, contractors, and a client who needs to stay in
          the loop the whole way through.
        </p>
        <p>
          Instead of stitching together spreadsheets, chat threads, and shared drives, FurnishFix
          keeps projects, rooms, tasks, and files in one workspace that designers, contractors,
          and clients can all see.
        </p>
        <p>
          We&apos;re building this in phases — starting with the foundation of projects, rooms,
          and tasks, with moodboards, procurement, and client approvals to follow.
        </p>
      </div>
    </div>
  );
}
