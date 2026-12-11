import { packageManagers } from "@/lib/package-manager";
import type { PackageManager } from "@/types/package-manager";

// npm, pnpm, yarn and bun all set npm_config_user_agent ("pnpm/10.4.0 npm/? node/v22…") for the CLIs they launch.
export const launchPackageManager = (): PackageManager => {
  const name = process.env.npm_config_user_agent?.split("/")[0];
  return packageManagers.find((manager) => manager === name) ?? "pnpm";
};
