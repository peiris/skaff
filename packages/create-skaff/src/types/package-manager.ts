export type PackageManager = "pnpm" | "bun" | "npm" | "yarn";

export type PackageManagerCommands = { dlx: string[]; exec: string[]; add: string[]; addDev: string[]; run: string; createNextFlag: string };

export type PackageManagerMeta = { label: string; description: string; logo: string | Uint8Array; mark: string[] };
