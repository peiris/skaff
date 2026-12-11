import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { PackageJson } from "@/types/package-json";

export async function addDbScripts(projectDir: string): Promise<void> {
  const path = join(projectDir, "package.json");
  const pkg: PackageJson = JSON.parse(await readFile(path, "utf8"));
  pkg.scripts = {
    ...pkg.scripts,
    "db:push": "drizzle-kit push",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio",
  };
  await writeFile(path, `${JSON.stringify(pkg, null, 2)}\n`);
}
