import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

type SeedComment = {
  id: number;
  authorName: string;
  content: string;
  createdAt: string;
};

type SeedProject = {
  id: number;
  title: string;
  slug: string;
  description: string;
  githubUrl: string;
  liveDemoUrl: string;
  imageUrl: string;
  createdAt: string;
  technologies: string[];
  comments: SeedComment[];
};

async function loadProjects(): Promise<SeedProject[]> {
  const file = path.join(process.cwd(), "data", "seed", "projects.json");
  return JSON.parse(await readFile(file, "utf8")) as SeedProject[];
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

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set to connect to PostgreSQL.");
}
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const projects = await loadProjects();

  await prisma.project.deleteMany();
  await prisma.technology.deleteMany();

  for (const project of projects) {
    await prisma.project.create({
      data: {
        id: project.id,
        title: project.title,
        slug: project.slug,
        description: project.description,
        githubUrl: project.githubUrl,
        liveDemoUrl: project.liveDemoUrl,
        imageUrl: project.imageUrl,
        createdAt: new Date(project.createdAt),
        projectTechnologies: {
          create: project.technologies.map((name) => ({
            technology: {
              connectOrCreate: {
                where: { name },
                create: { name, category: technologyCategory(name) },
              },
            },
          })),
        },
        comments: {
          create: project.comments.map((comment) => ({
            id: comment.id,
            authorName: comment.authorName,
            content: comment.content,
            createdAt: new Date(comment.createdAt),
          })),
        },
      },
    });
  }
}

main()
  .then(() => console.log("DevShowcase database seeded from data/seed/projects.json"))
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
