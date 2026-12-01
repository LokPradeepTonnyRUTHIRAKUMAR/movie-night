import { jsonError, serverError } from "@/lib/http";
import { getProject } from "@/lib/projects";

export async function GET(_request: Request, ctx: RouteContext<"/api/projects/[slug]">) {
  const { slug } = await ctx.params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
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
