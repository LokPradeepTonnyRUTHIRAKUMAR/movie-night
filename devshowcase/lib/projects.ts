// Server-only data access. Pages and Route Handlers use this module directly.
import "server-only";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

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

async function readProjects(): Promise<Project[]> {
  const file = path.join(process.cwd(), "data", "projects.json");
  return JSON.parse(await readFile(file, "utf8")) as Project[];
}

async function writeProjects(projects: Project[]): Promise<void> {
  const file = path.join(process.cwd(), "data", "projects.json");
  await writeFile(file, `${JSON.stringify(projects, null, 2)}\n`);
}

export async function getProjects(): Promise<Project[]> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return readProjects();
}

export async function getProject(slug: string): Promise<Project | undefined> {
  const projects = await readProjects();
  return projects.find((project) => project.slug === slug);
}

export function projectSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const projects = await readProjects();
  const project: Project = {
    id: Math.max(0, ...projects.map((item) => item.id)) + 1,
    ...input,
    slug: projectSlug(input.title),
    createdAt: new Date().toISOString(),
    comments: [],
  };
  await writeProjects([...projects, project]);
  return project;
}
