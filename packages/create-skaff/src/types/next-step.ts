import type { authProviders } from "@/lib/auth-providers";

export type NextStep = { title: string; command?: string; providers?: typeof authProviders };
