import type { Feature, FeatureGroup, FeatureId } from "@/types/feature";

export const featureGroups: FeatureGroup[] = [
  {
    title: "Styling",
    features: [
      { id: "typography", label: "Tailwind Typography", short: "Typography", description: "Prose styles for content" },
      { id: "shadcn", label: "Shadcn/ui", short: "Shadcn/ui", description: "All components in Base-UI" },
    ],
  },
  {
    title: "Libraries",
    features: [
      { id: "motion", label: "Framer Motion", short: "Motion", description: "Animations" },
      { id: "tanstackQuery", label: "TanStack Query", short: "Query", description: "Data Fetching and Caching" },
      { id: "nuqs", label: "Nuqs", short: "Nuqs", description: "URL params as State" },
    ],
  },
  {
    title: "Data",
    features: [{ id: "drizzle", label: "Drizzle ORM", short: "Drizzle", description: "Database and Migrations" }],
  },
  {
    title: "Auth",
    features: [{ id: "auth", label: "Better Auth", short: "Auth", description: "Memberships and Authentication" }],
  },
];

export const allFeatures: Feature[] = featureGroups.flatMap((group) => group.features);

export const defaultFeatureIds: FeatureId[] = allFeatures.map((feature) => feature.id);
