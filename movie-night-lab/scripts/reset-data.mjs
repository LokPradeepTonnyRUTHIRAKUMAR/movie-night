import { cp, mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const seed = path.join(root, "data", "seed");
const files = await readdir(seed);
await mkdir(path.join(root, "data"), { recursive: true });
await Promise.all(
  files.map((file) => cp(path.join(seed, file), path.join(root, "data", file))),
);
console.log("data/ restored from data/seed/");
