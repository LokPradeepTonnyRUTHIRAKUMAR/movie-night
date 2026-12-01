
import type { Metadata } from "next";
import { ProjectListClient } from "@/components/project-list-client";

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore developer projects built by the community.",
};

export default function ProjectsPage() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-3xl font-bold">Explore Projects</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        Discover projects created by developers and explore the technologies
        behind them.
      </p>

      <ProjectListClient />
    </main>
  );
}
