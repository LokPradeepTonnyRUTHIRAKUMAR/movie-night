"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Project } from "@/lib/projects";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; projects: Project[] };

export function ProjectListClient() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const response = await fetch("/api/projects");
        if (!response.ok) {
          const body: { error?: string } = await response.json().catch(() => ({}));
          throw new Error(body.error ?? `The API answered ${response.status}`);
        }
        const projects: Project[] = await response.json();
        if (!ignore) setState({ status: "done", projects });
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
  }, []);

  if (state.status === "loading") {
    return <p className="mt-8" role="status">Loading projects...</p>;
  }

  if (state.status === "error") {
    return (
      <p className="mt-8 text-red-700 dark:text-red-400" role="alert">
        Projects could not be loaded: {state.message}
      </p>
    );
  }

  if (state.projects.length === 0) {
    return <p className="mt-8">No projects have been submitted yet.</p>;
  }

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2">
      {state.projects.map((project) => (
        <article key={project.id} className="rounded-xl border border-zinc-300 p-6 dark:border-zinc-700">
          <h2 className="text-xl font-semibold">
            <Link href={`/projects/${project.slug}`} className="hover:underline">
              {project.title}
            </Link>
          </h2>
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">{project.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.technologies.map((technology) => (
              <span key={technology} className="rounded-full bg-zinc-200 px-3 py-1 text-xs text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                {technology}
              </span>
            ))}
          </div>
          <Link href={`/projects/${project.slug}`} className="mt-5 inline-block font-semibold underline">
            View Project →
          </Link>
        </article>
      ))}
    </div>
  );
}
