"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type ApiError = { error?: string; fields?: Record<string, string> };
type CreatedProject = { slug: string };

const inputClass = "mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700";

export function ProjectSubmitForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setPending(true);
    setError(null);
    setFields({});

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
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

      if (response.status === 201) {
        const project: CreatedProject = await response.json();
        formElement.reset();
        router.push(`/projects/${project.slug}`);
        return;
      }

      const body: ApiError = await response.json().catch(() => ({}));
      setError(body.error ?? `The API answered ${response.status}`);
      setFields(body.fields ?? {});
    } catch {
      setError("Network error: please try again.");
    } finally {
      setPending(false);
    }
  }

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
        <input {...fieldProps("title")} className={inputClass} />
        {fieldError("title")}
      </div>
      <div>
        <label htmlFor="description" className="block font-medium">Description</label>
        <textarea {...fieldProps("description")} rows={5} className={inputClass} />
        {fieldError("description")}
      </div>
      <div>
        <label htmlFor="githubUrl" className="block font-medium">GitHub URL</label>
        <input {...fieldProps("githubUrl")} type="url" className={inputClass} />
        {fieldError("githubUrl")}
      </div>
      <div>
        <label htmlFor="liveDemoUrl" className="block font-medium">Live demo URL (optional)</label>
        <input {...fieldProps("liveDemoUrl")} type="url" className={inputClass} />
        {fieldError("liveDemoUrl")}
      </div>
      <div>
        <label htmlFor="imageUrl" className="block font-medium">Image URL or public path (optional)</label>
        <input {...fieldProps("imageUrl")} className={inputClass} />
        {fieldError("imageUrl")}
      </div>
      <div>
        <label htmlFor="technologies" className="block font-medium">Technologies</label>
        <input
          {...fieldProps("technologies")}
          className={inputClass}
          placeholder="Next.js, TypeScript, Tailwind CSS"
        />
        <p className="mt-1 text-sm text-zinc-500">Separate 1 to 8 technologies with commas.</p>
        {fieldError("technologies")}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? "Submitting..." : "Submit project"}
      </button>
      {error && <p role="alert" className="text-red-700 dark:text-red-400">{error}</p>}
    </form>
  );
}
