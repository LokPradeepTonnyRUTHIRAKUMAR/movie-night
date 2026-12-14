"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { Project, ProjectComment } from "@/lib/projects";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; project: Project };

export function ProjectDetailsClient({ slug }: { slug: string }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });
  const [commentPending, setCommentPending] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentFields, setCommentFields] = useState<Record<string, string>>({});
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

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

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setCommentPending(true);
    setCommentError(null);
    setCommentFields({});

    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(slug)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: form.get("authorName"),
          content: form.get("content"),
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setCommentError(body.error ?? `The API answered ${response.status}`);
        setCommentFields(body.fields ?? {});
        return;
      }

      const comment = body as ProjectComment;
      setState((current) =>
        current.status === "done"
          ? {
              status: "done",
              project: { ...current.project, comments: [...current.project.comments, comment] },
            }
          : current,
      );
      formElement.reset();
    } catch {
      setCommentError("Network error: please try again.");
    } finally {
      setCommentPending(false);
    }
  }

  async function removeProject() {
    if (!window.confirm("Delete this project and its comments? This cannot be undone.")) return;
    setDeletePending(true);
    setDeleteError(null);
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      if (response.status === 204) {
        router.replace("/projects");
        router.refresh();
        return;
      }
      const body: { error?: string } = await response.json().catch(() => ({}));
      setDeleteError(body.error ?? `The API answered ${response.status}`);
    } catch {
      setDeleteError("Network error: please try again.");
    } finally {
      setDeletePending(false);
    }
  }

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

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Link href={`/projects/${project.slug}/edit`} className="underline">
          Edit project
        </Link>
        <button
          type="button"
          onClick={removeProject}
          disabled={deletePending}
          className="text-red-700 underline disabled:opacity-60 dark:text-red-400"
        >
          {deletePending ? "Deleting..." : "Delete project"}
        </button>
        {deleteError && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{deleteError}</p>}
      </div>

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
          <div className="mt-3 space-y-3">
            {project.comments.map((comment) => (
              <article key={comment.id} className="rounded-lg border p-4">
                <p className="font-semibold">{comment.authorName}</p>
                <p className="mt-2 text-sm">{comment.content}</p>
                <time dateTime={comment.createdAt} className="mt-2 block text-xs text-zinc-500">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </time>
              </article>
            ))}
          </div>
        )}

        <form onSubmit={submitComment} noValidate className="mt-6 space-y-3">
          <h3 className="font-semibold">Add a comment</h3>
          <div>
            <label htmlFor="authorName" className="block text-sm font-medium">Your name</label>
            <input
              id="authorName"
              name="authorName"
              required
              minLength={2}
              maxLength={40}
              aria-invalid={Boolean(commentFields.authorName)}
              aria-describedby={commentFields.authorName ? "authorName-error" : undefined}
              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
            />
            {commentFields.authorName && (
              <p id="authorName-error" className="mt-1 text-sm text-red-700 dark:text-red-400">
                {commentFields.authorName}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="content" className="block text-sm font-medium">Comment</label>
            <textarea
              id="content"
              name="content"
              required
              minLength={3}
              maxLength={1000}
              rows={3}
              aria-invalid={Boolean(commentFields.content)}
              aria-describedby={commentFields.content ? "content-error" : undefined}
              className="mt-1 block w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
            />
            {commentFields.content && (
              <p id="content-error" className="mt-1 text-sm text-red-700 dark:text-red-400">
                {commentFields.content}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={commentPending}
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-60"
          >
            {commentPending ? "Posting..." : "Post comment"}
          </button>
          {commentError && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{commentError}</p>}
        </form>
      </section>
    </main>
  );
}
