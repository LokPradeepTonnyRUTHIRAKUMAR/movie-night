"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Project } from "@/lib/projects";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; project: Project };

export function ProjectDetailsClient({ slug }: { slug: string }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let ignore = false;
    async function load() {
      setState({ status: "loading" });
      try {
        const response = await fetch(`/api/projects/${encodeURIComponent(slug)}`);
        if (!response.ok) {
          const body: { error?: string } = await response.json().catch(() => ({}));
          throw new Error(body.error ?? `The API answered ${response.status}`);
        }
        const project: Project = await response.json();
        if (!ignore) setState({ status: "done", project });
      } catch (error) {
        if (!ignore) {
          setState({
            status: "error",
            message: error instanceof Error ? error.message : "Network error",
          });
        }
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, [slug]);

  if (state.status === "loading") {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <p role="status">Loading project...</p>
      </main>
    );
  }

  if (state.status === "error") {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <p role="alert" className="text-red-700 dark:text-red-400">
          The project could not be loaded: {state.message}
        </p>
        <Link href="/projects" className="mt-4 inline-block underline">
          Back to Projects
        </Link>
      </main>
    );
  }

  const { project } = state;
  return (
    <main className="mx-auto max-w-3xl p-8">
      <Link href="/projects" className="text-sm underline">
        ← Back to Projects
      </Link>
      <h1 className="mt-6 text-4xl font-bold">{project.title}</h1>
      <p className="mt-4 text-zinc-600 dark:text-zinc-400">{project.description}</p>

      <h2 className="mt-8 text-xl font-semibold">Technologies Used</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {project.technologies.map((technology) => (
          <span key={technology} className="rounded-full bg-zinc-200 px-3 py-1 text-sm dark:bg-zinc-800">
            {technology}
          </span>
        ))}
      </div>

      <div className="mt-8 flex gap-5">
        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="underline">
          GitHub Repository
        </a>
        {project.liveDemoUrl && (
          <a href={project.liveDemoUrl} target="_blank" rel="noopener noreferrer" className="underline">
            Live Demo
          </a>
        )}
      </div>

      {project.imageUrl && (
        <p className="mt-5 break-all text-sm text-zinc-500">Project image: {project.imageUrl}</p>
      )}

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Community Comments</h2>
        {project.comments.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">No comments yet.</p>
        ) : (
          project.comments.map((comment) => (
            <article key={comment.id} className="mt-4 rounded-lg border p-4">
              <p className="font-semibold">{comment.authorName}</p>
              <p className="mt-2 text-sm">{comment.content}</p>
              <p className="mt-2 text-xs text-zinc-500">{comment.createdAt}</p>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
