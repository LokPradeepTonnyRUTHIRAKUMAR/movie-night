"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { Project } from "@/lib/projects";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; project: Project };

type ApiError = { error?: string; fields?: Record<string, string> };

const inputClass =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700";

export function ProjectEditForm({ slug }: { slug: string }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  useEffect(() => {
    let ignore = false;
    async function loadProject() {
      try {
        const response = await fetch(`/api/projects/${encodeURIComponent(slug)}`);
        const body = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(body.error ?? `The API answered ${response.status}`);
        if (!ignore) setState({ status: "ready", project: body as Project });
      } catch (loadError) {
        if (!ignore) {
          setState({
            status: "error",
            message: loadError instanceof Error ? loadError.message : "Network error",
          });
        }
      }
    }
    loadProject();
    return () => {
      ignore = true;
    };
  }, [slug]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.status !== "ready") return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    setFields({});
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(slug)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.get("title"),
          description: form.get("description"),
          githubUrl: form.get("githubUrl"),
          liveDemoUrl: form.get("liveDemoUrl"),
          imageUrl: form.get("imageUrl"),
          technologies: String(form.get("technologies") ?? "")
            .split(",")
            .map((technology) => technology.trim())
            .filter(Boolean),
        }),
      });
      const body = (await response.json().catch(() => ({}))) as Project & ApiError;
      if (!response.ok) {
        setError(body.error ?? `The API answered ${response.status}`);
        setFields(body.fields ?? {});
        return;
      }
      router.replace(`/projects/${body.slug}`);
      router.refresh();
    } catch {
      setError("Network error: please try again.");
    } finally {
      setPending(false);
    }
  }

  if (state.status === "loading") {
    return <p role="status" className="mt-6">Loading project...</p>;
  }
  if (state.status === "error") {
    return (
      <div className="mt-6">
        <p role="alert" className="text-red-700 dark:text-red-400">{state.message}</p>
        <Link href="/projects" className="mt-3 inline-block underline">Back to projects</Link>
      </div>
    );
  }

  const { project } = state;
  function fieldProps(name: string) {
    return {
      id: name,
      name,
      "aria-invalid": Boolean(fields[name]),
      "aria-describedby": fields[name] ? `${name}-error` : undefined,
    };
  }

  function fieldError(name: string) {
    return fields[name] ? (
      <p id={`${name}-error`} className="mt-1 text-sm text-red-700 dark:text-red-400">
        {fields[name]}
      </p>
    ) : null;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
      <div>
        <label htmlFor="title" className="block font-medium">Project title</label>
        <input {...fieldProps("title")} defaultValue={project.title} className={inputClass} />
        {fieldError("title")}
      </div>
      <div>
        <label htmlFor="description" className="block font-medium">Description</label>
        <textarea {...fieldProps("description")} defaultValue={project.description} rows={5} className={inputClass} />
        {fieldError("description")}
      </div>
      <div>
        <label htmlFor="githubUrl" className="block font-medium">GitHub URL</label>
        <input {...fieldProps("githubUrl")} type="url" defaultValue={project.githubUrl} className={inputClass} />
        {fieldError("githubUrl")}
      </div>
      <div>
        <label htmlFor="liveDemoUrl" className="block font-medium">Live demo URL (optional)</label>
        <input {...fieldProps("liveDemoUrl")} type="url" defaultValue={project.liveDemoUrl} className={inputClass} />
        {fieldError("liveDemoUrl")}
      </div>
      <div>
        <label htmlFor="imageUrl" className="block font-medium">Image URL or public path (optional)</label>
        <input {...fieldProps("imageUrl")} defaultValue={project.imageUrl} className={inputClass} />
        {fieldError("imageUrl")}
      </div>
      <div>
        <label htmlFor="technologies" className="block font-medium">Technologies</label>
        <input
          {...fieldProps("technologies")}
          defaultValue={project.technologies.join(", ")}
          className={inputClass}
        />
        <p className="mt-1 text-sm text-zinc-500">Separate 1 to 8 technologies with commas.</p>
        {fieldError("technologies")}
      </div>
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save changes"}
        </button>
        <Link href={`/projects/${project.slug}`} className="self-center underline">Cancel</Link>
      </div>
      {error && <p role="alert" className="text-red-700 dark:text-red-400">{error}</p>}
    </form>
  );
}
