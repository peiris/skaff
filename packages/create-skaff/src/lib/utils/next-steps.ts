import { authProviders } from "@/lib/auth-providers";
import { packageManagerCommands } from "@/lib/package-manager";
import type { NextStep } from "@/types/next-step";
import type { ScaffoldConfig } from "@/types/scaffold-config";

export const nextSteps = (config: ScaffoldConfig): NextStep[] =>
  [
    config.name === "." ? null : { title: "Enter the project", command: `cd ${config.name}` },
    config.features.has("auth") ? { title: "Fill in the OAuth values in .env.local", providers: authProviders } : null,
    { title: "Start the dev server", command: `${packageManagerCommands[config.packageManager].run} dev` },
  ].filter((step) => step !== null);
