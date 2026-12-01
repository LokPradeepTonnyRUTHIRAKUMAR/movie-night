import type { Metadata } from "next";
import { ProjectSubmitForm } from "@/components/project-submit-form";

export const metadata: Metadata = {
  title: "Submit a Project",
  description: "Share a developer project with the community.",
};

export default function SubmitProjectPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Submit a Project</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        Share what you built and the technologies you used.
      </p>
      <ProjectSubmitForm />
    </main>
  );
}
