import { authSchemaPath } from "@/lib/auth-providers";
import type { FileMap } from "@/types/file-map";

// Better Auth's generated tables live in their own file so `auth generate` can overwrite it;
// drizzle-kit reads both.
const configSource = (auth: boolean) => `import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: ${auth ? `["./lib/db/schema.ts", "./${authSchemaPath}"]` : '"./lib/db/schema.ts"'},
  out: "./drizzle",
  dbCredentials: { url: "sqlite.db" },
});
`;

const clientSource = `import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

export const db = drizzle({ client: new Database("sqlite.db") });
`;

const schemaSource = `// Your tables go here: declare each one with sqliteTable() from "drizzle-orm/sqlite-core" and
// export it, then run the db:push script to apply the change to sqlite.db.
export {};
`;

export function drizzleFiles(auth: boolean): FileMap {
  return {
    "drizzle.config.ts": configSource(auth),
    "lib/db/client.ts": clientSource,
    "lib/db/schema.ts": schemaSource,
  };
}
