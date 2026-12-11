import type { ReactNode } from "react";
import type { FeatureId } from "@/types/feature";
import type { Font } from "@/types/font";
import type { IconLibrary } from "@/types/icon-library";
import type { PackageManager } from "@/types/package-manager";
import type { ScaffoldConfig } from "@/types/scaffold-config";
import type { ShadcnPreset } from "@/types/shadcn-preset";
import type { StepState } from "@/types/step-state";

export type WizardAppProps = { initialName: string; cwd: string; dryRun: boolean };

export type UiButtonProps = {
  label: string;
  kbd?: string;
  variant: "primary" | "secondary" | "ghost";
  size?: "compact" | "large";
  disabled?: boolean;
  onPress: () => void;
};

export type ScreenAction = { label: string; onPress: () => void; disabled?: boolean };

export type ScreenFrameProps = {
  prompt: string;
  contentRows: number;
  hint?: ReactNode;
  hintColor?: string;
  hintGap?: number;
  back?: ScreenAction;
  primary?: ScreenAction;
  children: ReactNode;
};

export type StepProps = { onBack: () => void; onContinue: () => void };

export type OptionCardBodyProps = {
  kind: "radio" | "checkbox";
  label: string;
  description?: string;
  labelWidth: number;
  width: number;
  selected: boolean;
  active: boolean;
  hovered: boolean;
};

export type OptionCardItem = { id: string; label: string; description?: string; selected: boolean };

export type OptionCardGridProps = {
  kind: "radio" | "checkbox";
  items: readonly OptionCardItem[];
  columns: number;
  cellWidth: number;
  labelWidth: number;
  activeIndex: number;
  onActive: (index: number) => void;
  onPress: (index: number) => void;
};

export type ChoiceCardProps = { label: string; logo: string | Uint8Array; mark: string[]; selected: boolean; onPress: () => void };

export type PageWelcomeProps = StepProps & { name: string; onName: (name: string) => void; valid: boolean };

export type PageManagerProps = StepProps & { packageManager: PackageManager; onPackageManager: (value: PackageManager) => void };

export type PageIconsProps = StepProps & { iconLibrary: IconLibrary; onIconLibrary: (value: IconLibrary) => void };

export type PageFontProps = StepProps & { font: Font; onFont: (value: Font) => void };

export type PageFeaturesProps = StepProps & { features: FeatureId[]; onFeatures: (value: FeatureId[]) => void };

export type PageThemeProps = StepProps & { preset: ShadcnPreset; onPreset: (value: ShadcnPreset) => void };

export type PageReviewProps = StepProps & { config: ScaffoldConfig };

export type PageProgressProps = { config: ScaffoldConfig; onExit: (error?: string) => void };

export type StepWindowProps = { steps: StepState[]; width: number };

export type NodeVersionNoticeProps = { problem: string; onExit: () => void };
