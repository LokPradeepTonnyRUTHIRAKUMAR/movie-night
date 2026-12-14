import type { Metadata } from "next";
import { ProjectEditForm } from "@/components/project-edit-form";

export const metadata: Metadata = {
  title: "Edit Project",
  description: "Update a developer project in DevShowcase.",
};

export default async function EditProjectPage({
  params,
}: PageProps<"/projects/[slug]/edit">) {
  const { slug } = await params;
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Edit Project</h1>
      <p className="mt-3 text-zinc-600 dark:text-zinc-400">
        Update the project details and technologies.
      </p>
      <ProjectEditForm slug={slug} />
    </main>
  );
}
