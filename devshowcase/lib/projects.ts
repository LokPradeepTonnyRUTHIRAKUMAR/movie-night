import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type ProjectComment = {
  id: number;
  authorName: string;
  content: string;
  createdAt: string;
};

export type Project = {
  id: number;
  title: string;
  slug: string;
  description: string;
  githubUrl: string;
  liveDemoUrl: string;
  imageUrl: string;
  createdAt: string;
  technologies: string[];
  comments: ProjectComment[];
};

export type ProjectInput = Pick<
  Project,
  "title" | "description" | "githubUrl" | "liveDemoUrl" | "imageUrl" | "technologies"
>;

export type CommentInput = Pick<ProjectComment, "authorName" | "content">;

const projectInclude = {
  projectTechnologies: { include: { technology: true } },
  comments: { orderBy: { createdAt: "asc" } },
} satisfies Prisma.ProjectInclude;

type ProjectRecord = Prisma.ProjectGetPayload<{ include: typeof projectInclude }>;

function toProject(record: ProjectRecord): Project {
  return {
    id: record.id,
    title: record.title,
    slug: record.slug,
    description: record.description,
    githubUrl: record.githubUrl,
    liveDemoUrl: record.liveDemoUrl,
    imageUrl: record.imageUrl,
    createdAt: record.createdAt.toISOString(),
    technologies: record.projectTechnologies
      .map((link) => link.technology.name)
      .sort((a, b) => a.localeCompare(b)),
    comments: record.comments.map((comment) => ({
      id: comment.id,
      authorName: comment.authorName,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
    })),
  };
}

function technologyCategory(name: string): string {
  const value = name.toLowerCase();
  if (["react", "next.js", "tailwind css", "vue", "svelte"].includes(value)) return "Frontend";
  if (["node.js", "fastapi", "express", "django"].includes(value)) return "Backend";
  if (["mongodb", "postgresql", "sqlite", "mysql"].includes(value)) return "Database";
  if (["python", "javascript", "typescript", "java", "go"].includes(value)) return "Language";
  if (value.includes("openai") || value === "ai") return "AI";
  return "Tools";
}

function technologyLinks(technologies: string[]) {
  return {
    create: technologies.map((name) => ({
      technology: {
        connectOrCreate: {
          where: { name },
          create: { name, category: technologyCategory(name) },
        },
      },
    })),
  };
}

export async function getProjects(): Promise<Project[]> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  const projects = await prisma.project.findMany({
    include: projectInclude,
    orderBy: { id: "asc" },
  });
  return projects.map(toProject);
}

export async function getProject(slug: string): Promise<Project | undefined> {
  const project = await prisma.project.findUnique({
    where: { slug },
    include: projectInclude,
  });
  return project ? toProject(project) : undefined;
}

export function projectSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const { technologies, ...projectData } = input;
  const project = await prisma.project.create({
    data: {
      ...projectData,
      slug: projectSlug(input.title),
      projectTechnologies: technologyLinks(technologies),
    },
    include: projectInclude,
  });
  return toProject(project);
}

export async function updateProject(
  slug: string,
  input: ProjectInput,
): Promise<Project | undefined> {
  const existing = await prisma.project.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!existing) return undefined;
  const { technologies, ...projectData } = input;

  const project = await prisma.project.update({
    where: { slug },
    data: {
      ...projectData,
      slug: projectSlug(input.title),
      projectTechnologies: {
        deleteMany: {},
        ...technologyLinks(technologies),
      },
    },
    include: projectInclude,
  });
  return toProject(project);
}

export async function deleteProject(slug: string): Promise<boolean> {
  const result = await prisma.project.deleteMany({ where: { slug } });
  return result.count > 0;
}

export async function createComment(
  slug: string,
  input: CommentInput,
): Promise<ProjectComment | undefined> {
  const project = await prisma.project.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!project) return undefined;

  const comment = await prisma.comment.create({
    data: { ...input, projectId: project.id },
  });
  return {
    id: comment.id,
    authorName: comment.authorName,
    content: comment.content,
    createdAt: comment.createdAt.toISOString(),
  };
}
