// Server-only: a Client Component that imports and uses this file fails the build.
// Type imports (import type { Movie }) are fine: they disappear at build.
// The pages and the Route Handlers call these functions on the server.
// In session 9, Prisma replaces the JSON files: only this file changes.
import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";

export type Movie = {
  id: number;
  title: string;
  year: number;
  genre: string;
  minutes: number;
};

export type Vote = {
  movieId: number;
  count: number;
};

export type Review = {
  id: number;
  movieId: number;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
};

export type ReviewInput = Pick<Review, "author" | "rating" | "text">;

export type VoteResults = {
  votes: Vote[];
  countedAt: string;
};

// A slow database, to keep the loading states visible: DEMO_LATENCY_MS=0 turns it off.
const LATENCY_MS = Number(process.env.DEMO_LATENCY_MS ?? 800);

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getMovies(): Promise<Movie[]> {
  await wait(LATENCY_MS);
  return prisma.movie.findMany({ orderBy: { id: "asc" } });
}

// cache(): generateMetadata and the page share one movie query per request.
export const getMovie = cache(async (id: number): Promise<Movie | undefined> => {
  await wait(LATENCY_MS);
  return (await prisma.movie.findUnique({ where: { id } })) ?? undefined;
});

export async function getVotes(): Promise<VoteResults> {
  await wait(LATENCY_MS);
  const votes = await prisma.vote.findMany({ orderBy: { movieId: "asc" } });
  return { votes, countedAt: new Date().toISOString() };
}

// The id comes from the URL, so it is a string: "2" -> 2, "abc" or "2.5" -> null
export function parseId(value: string): number | null {
  return /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

// One more vote for a movie. undefined: no such movie
export async function addVote(movieId: number): Promise<Vote | undefined> {
  const movie = await prisma.movie.findUnique({ where: { id: movieId }, select: { id: true } });
  if (!movie) return undefined;
  return prisma.vote.upsert({
    where: { movieId },
    create: { movieId, count: 1 },
    update: { count: { increment: 1 } },
  });
}

export async function getReviews(movieId: number): Promise<Review[]> {
  const reviews = await prisma.review.findMany({
    where: { movieId },
    orderBy: { id: "asc" },
  });
  return reviews.map((review) => ({
    ...review,
    createdAt: review.createdAt.toISOString(),
  }));
}

export async function createReview(movieId: number, input: ReviewInput): Promise<Review> {
  const review = await prisma.review.create({
    data: { movieId, ...input },
  });
  return { ...review, createdAt: review.createdAt.toISOString() };
}

// PUT replaces the author, the rating and the text. undefined: no such review for this movie
export async function updateReview(
  movieId: number,
  reviewId: number,
  input: ReviewInput,
): Promise<Review | undefined> {
  const review = await prisma.review.findFirst({ where: { id: reviewId, movieId } });
  if (!review) return undefined;
  const updated = await prisma.review.update({
    where: { id: reviewId },
    data: input,
  });
  return { ...updated, createdAt: updated.createdAt.toISOString() };
}

export async function deleteReview(movieId: number, reviewId: number): Promise<boolean> {
  const result = await prisma.review.deleteMany({ where: { id: reviewId, movieId } });
  return result.count > 0;
}
