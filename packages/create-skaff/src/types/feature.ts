export type FeatureId = "typography" | "shadcn" | "ui-sdk" | "motion" | "nuqs" | "tanstackQuery" | "drizzle" | "auth";

export type Feature = { id: FeatureId; label: string; short: string; description: string };

export type FeatureGroup = { title: string; features: Feature[] };
