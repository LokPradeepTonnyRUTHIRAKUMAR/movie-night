import { revalidatePath } from "next/cache";
import { jsonError, readJson, serverError } from "@/lib/http";
import {
  deleteProject,
  getProject,
  isUniqueConstraintError,
  projectSlug,
  updateProject,
} from "@/lib/projects";
import { validateProjectInput } from "@/lib/validate";

type Context = RouteContext<"/api/projects/[slug]">;

function validSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export async function GET(_request: Request, ctx: Context) {
  const { slug } = await ctx.params;
  if (!validSlug(slug)) {
    return jsonError(400, "The slug must contain lowercase letters, numbers, and single hyphens.");
  }

  try {
    const project = await getProject(slug);
    if (!project) return jsonError(404, "Project not found");
    return Response.json(project);
  } catch (err) {
    return serverError(err);
  }
}

export async function PUT(request: Request, ctx: Context) {
  const { slug } = await ctx.params;
  if (!validSlug(slug)) {
    return jsonError(400, "The slug must contain lowercase letters, numbers, and single hyphens.");
  }

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;
  const result = validateProjectInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid project", result.fields);

  try {
    const updated = await updateProject(slug, result.data);
    if (!updated) return jsonError(404, "Project not found");
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath(`/projects/${projectSlug(result.data.title)}`);
    revalidatePath(`/projects/${slug}/edit`);
    return Response.json(updated);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return jsonError(422, "Invalid project", { title: "A project with this title already exists." });
    }
    return serverError(error);
  }
}

export async function DELETE(_request: Request, ctx: Context) {
  const { slug } = await ctx.params;
  if (!validSlug(slug)) {
    return jsonError(400, "The slug must contain lowercase letters, numbers, and single hyphens.");
  }

  try {
    if (!(await deleteProject(slug))) return jsonError(404, "Project not found");
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${slug}`);
    revalidatePath(`/projects/${slug}/edit`);
    return new Response(null, { status: 204 });
  } catch (error) {
    return serverError(error);
  }
}
