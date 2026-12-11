import type { FeatureId } from "@/types/feature";
import type { Screen } from "@/types/screen";

// One question per screen (STYLEGUIDE.md §4); the theme screen only exists when shadcn/ui is on.
export const pagesFor = (features: readonly FeatureId[]): Exclude<Screen, "progress">[] =>
  (["project", "manager", "icons", "font", "features", "theme", "review"] as const).filter((page) => page !== "theme" || features.includes("shadcn"));
