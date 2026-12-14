import { revalidatePath } from "next/cache";
import { jsonError, readJson, serverError } from "@/lib/http";
import {
  createProject,
  getProject,
  getProjects,
  isUniqueConstraintError,
  projectSlug,
} from "@/lib/projects";
import { validateProjectInput } from "@/lib/validate";

export async function GET() {
  try {
    return Response.json(await getProjects());
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request: Request) {
  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateProjectInput(parsed.body);
  if (!result.ok) return jsonError(422, "Invalid project", result.fields);

  try {
    const slug = projectSlug(result.data.title);
    if (await getProject(slug)) {
      return jsonError(422, "Invalid project", { title: "A project with this title already exists." });
    }

    const project = await createProject(result.data);
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${project.slug}`);
    return Response.json(project, {
      status: 201,
      headers: { Location: `/api/projects/${project.slug}` },
    });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return jsonError(422, "Invalid project", { title: "A project with this title already exists." });
    }
    return serverError(err);
  }
}
