import { revalidatePath } from "next/cache";
import { jsonError, readJson, serverError } from "@/lib/http";
import { createComment, getProject } from "@/lib/projects";
import { validateCommentInput } from "@/lib/validate";

type Context = RouteContext<"/api/projects/[slug]/comments">;

function validSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export async function GET(_request: Request, ctx: Context) {
  const { slug } = await ctx.params;
  if (!validSlug(slug)) return jsonError(400, "Invalid project slug");

  try {
    const project = await getProject(slug);
    if (!project) return jsonError(404, "Project not found");
    return Response.json(project.comments);
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request: Request, ctx: Context) {
  const { slug } = await ctx.params;
  if (!validSlug(slug)) return jsonError(400, "Invalid project slug");

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;
  const result = validateCommentInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid comment", result.fields);

  try {
    const comment = await createComment(slug, result.data);
    if (!comment) return jsonError(404, "Project not found");
    revalidatePath(`/projects/${slug}`);
    return Response.json(comment, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
