import { allFeatures } from "@/lib/features";
import { fontMeta } from "@/lib/font";
import { iconLibraryMeta } from "@/lib/icon-library";
import { palette } from "@/lib/palette";
import { projectDir } from "@/lib/scaffold-config";
import { buildScaffoldSteps } from "@/lib/scaffold-steps";
import { shadcnPresetMeta } from "@/lib/shadcn-presets";
import { smallCaps } from "@/lib/small-caps";
import { clip } from "@/lib/utils/clip";
import { displayPath } from "@/lib/utils/display-path";
import { ScreenFrame } from "@/components/screen-frame";
import type { PageReviewProps } from "@/types/prompt-props";

// 78 cols: 13-col label lane + the 63-col Features line when every feature is on.
const width = 78;
const alwaysIncluded = "Next.js + TS · Tailwind v4 · Ultracite · AGENTS.md";

export function PageReview({ config, onBack, onContinue }: PageReviewProps) {
  const chosen = allFeatures.filter((feature) => config.features.has(feature.id));
  const stepCount = buildScaffoldSteps(config).length;
  const minutes = Math.max(1, Math.round((stepCount * 12) / 60));
  const target = config.name === "." ? "in this folder" : config.name;
  const rows: [string, string, string][] = [
    ["Project", config.name, `  · ${config.packageManager}`],
    ["Design", iconLibraryMeta[config.iconLibrary].label, `  · ${fontMeta[config.font].label}${config.features.has("shadcn") ? `  · ${shadcnPresetMeta[config.shadcnPreset].label} preset` : ""}`],
    ["Features", clip(chosen.length ? chosen.map((feature) => feature.short).join(" · ") : "none", width - 2 - 13), ""],
    ["Always", "", alwaysIncluded],
  ];
  const hint = config.dryRun
    ? `ℹ ${stepCount} ${smallCaps(`steps · dry run, nothing is written`)}`
    : `ℹ ${stepCount} ${smallCaps(`steps · ~${minutes} min · writes to ${displayPath(projectDir(config))}`)}`;

  return (
    <ScreenFrame
      prompt={`Ready to generate ${target}?`}
      contentRows={rows.length}
      hint={hint}
      hintGap={1}
      back={{ label: "Back", onPress: onBack }}
      primary={{ label: config.dryRun ? "Preview" : "✦ Generate", onPress: onContinue }}
    >
      <box flexDirection="column" width={width} flexShrink={0}>
        {rows.map(([label, value, secondary]) => (
          <box key={label} flexDirection="row" paddingLeft={1} paddingRight={1}>
            <text width={13} fg={palette.dim}>
              {label}
            </text>
            <text wrapMode="none">
              <span fg={palette.text}>{value}</span>
              <span fg={palette.subtle}>{clip(secondary, width - 2 - 13 - [...value].length)}</span>
            </text>
          </box>
        ))}
      </box>
    </ScreenFrame>
  );
}
