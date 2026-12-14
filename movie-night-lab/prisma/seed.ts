import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/prisma/client";

type SeedMovie = {
  id: number;
  title: string;
  year: number;
  genre: string;
  minutes: number;
};

type SeedVote = { movieId: number; count: number };
type SeedReview = {
  id: number;
  movieId: number;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
};

async function loadSeed<T>(name: string): Promise<T> {
  const file = path.join(process.cwd(), "data", "seed", name);
  return JSON.parse(await readFile(file, "utf8")) as T;
}

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const [movies, votes, reviews] = await Promise.all([
    loadSeed<SeedMovie[]>("movies.json"),
    loadSeed<SeedVote[]>("votes.json"),
    loadSeed<SeedReview[]>("reviews.json"),
  ]);

  await prisma.review.deleteMany();
  await prisma.vote.deleteMany();
  await prisma.movie.deleteMany();

  for (const movie of movies) {
    await prisma.movie.create({ data: movie });
  }
  for (const vote of votes) {
    await prisma.vote.create({ data: vote });
  }
  for (const review of reviews) {
    await prisma.review.create({
      data: { ...review, createdAt: new Date(review.createdAt) },
    });
  }
}

main()
  .then(() => console.log("SQLite database seeded from data/seed/"))
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
