import type { CommentInput, ProjectInput } from "@/lib/projects";

export type FieldErrors = Record<string, string>;
export type Validation<T> = { ok: true; data: T } | { ok: false; fields: FieldErrors };

function asObject(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateProjectInput(body: unknown): Validation<ProjectInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length < 3 || title.length > 80) fields.title = "Enter 3 to 80 characters.";

  const description = typeof input.description === "string" ? input.description.trim() : "";
  if (description.length < 20 || description.length > 1000) {
    fields.description = "Enter 20 to 1000 characters.";
  }

  const githubUrl = typeof input.githubUrl === "string" ? input.githubUrl.trim() : "";
  if (!isHttpUrl(githubUrl)) fields.githubUrl = "Enter a valid http or https URL.";

  const liveDemoUrl = typeof input.liveDemoUrl === "string" ? input.liveDemoUrl.trim() : "";
  if (liveDemoUrl && !isHttpUrl(liveDemoUrl)) {
    fields.liveDemoUrl = "Enter a valid http or https URL, or leave this blank.";
  }

  const imageUrl = typeof input.imageUrl === "string" ? input.imageUrl.trim() : "";
  if (
    imageUrl &&
    !(imageUrl.startsWith("/") && !imageUrl.startsWith("//")) &&
    !isHttpUrl(imageUrl)
  ) {
    fields.imageUrl = "Enter a relative path, http URL, or leave this blank.";
  }

  const technologyValues = Array.isArray(input.technologies) ? input.technologies : [];
  const technologiesAreStrings = technologyValues.every((technology) => typeof technology === "string");
  const technologies = technologyValues
    .map((technology) => (typeof technology === "string" ? technology.trim() : ""))
    .filter(Boolean);
  const uniqueTechnologies = [...new Map(technologies.map((technology) => [technology.toLowerCase(), technology])).values()];
  if (
    !Array.isArray(input.technologies) ||
    !technologiesAreStrings ||
    uniqueTechnologies.length === 0 ||
    uniqueTechnologies.length > 8 ||
    uniqueTechnologies.some((technology) => technology.length > 40)
  ) {
    fields.technologies = "Enter 1 to 8 technologies, each no longer than 40 characters.";
  }

  if (!title || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))) {
    fields.title = "Title must contain at least one letter or number.";
  }

  if (Object.keys(fields).length) return { ok: false, fields };
  return {
    ok: true,
    data: { title, description, githubUrl, liveDemoUrl, imageUrl, technologies: uniqueTechnologies },
  };
}

export function validateCommentInput(body: unknown): Validation<CommentInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};
  const authorName = typeof input.authorName === "string" ? input.authorName.trim() : "";
  const content = typeof input.content === "string" ? input.content.trim() : "";

  if (authorName.length < 2 || authorName.length > 40) {
    fields.authorName = "Enter 2 to 40 characters.";
  }
  if (content.length < 3 || content.length > 1000) {
    fields.content = "Enter 3 to 1000 characters.";
  }

  if (Object.keys(fields).length) return { ok: false, fields };
  return { ok: true, data: { authorName, content } };
}
