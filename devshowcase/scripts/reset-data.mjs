import { cp } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
await cp(
  path.join(root, "data", "seed", "projects.json"),
  path.join(root, "data", "projects.json"),
);
console.log("data/projects.json restored from data/seed/projects.json");
