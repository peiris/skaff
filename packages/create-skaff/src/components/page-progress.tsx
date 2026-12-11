import { useKeyboard } from "@opentui/react";
import { clock, useElapsed } from "@/lib/hooks/use-elapsed";
import { useScaffoldRunner } from "@/lib/hooks/use-scaffold-runner";
import { packageManagerCommands } from "@/lib/package-manager";
import { palette } from "@/lib/palette";
import { smallCaps } from "@/lib/small-caps";
import { clip } from "@/lib/utils/clip";
import { ScreenFrame } from "@/components/screen-frame";
import { StepWindow } from "@/components/step-window";
import type { PageProgressProps } from "@/types/prompt-props";

const width = 62;

// Screens 8 and 9: the step window while the scaffold runs, then the next steps (STYLEGUIDE.md §4).
export function PageProgress({ config, onExit }: PageProgressProps) {
  const { steps, finished, error, startedAt } = useScaffoldRunner(config);
  const elapsed = useElapsed(startedAt, !finished);
  const done = steps.filter((step) => step.status === "done").length;
  const target = config.name === "." ? "this folder" : config.name;

  useKeyboard((key) => {
    if (finished && (key.name === "return" || key.name === "escape" || key.name === "q")) {
      onExit(error ?? undefined);
    }
  });

  if (finished && !error) {
    const dev = `${packageManagerCommands[config.packageManager].run} dev`;
    const next = config.dryRun
      ? ["Run again without --dry-run to generate the project"]
      : [
          config.name === "." ? dev : `cd ${config.name} && ${dev}`,
          config.features.has("auth") ? "Open http://localhost:3000 and try /sign-in" : "Open http://localhost:3000",
          "Read AGENTS.md before handing the repo to an AI agent",
        ];
    const hint = config.dryRun
      ? `ℹ ${steps.length} ${smallCaps("steps planned · nothing was written")}`
      : `ℹ ${steps.length} ${smallCaps("steps in")} ${clock(elapsed)}${config.features.has("auth") ? ` · ${smallCaps("sign-in keys and callbacks are in the README")}` : ""}`;
    return (
      <ScreenFrame
        prompt={config.dryRun ? "Dry run finished" : config.name === "." ? "Your app is ready" : `${config.name} is ready`}
        contentRows={next.length}
        hint={hint}
        hintGap={1}
        primary={{ label: "Exit", onPress: () => onExit() }}
      >
        <box flexDirection="column" width={width} flexShrink={0}>
          {next.map((line, index) => (
            <box key={line} flexDirection="row" paddingLeft={1} paddingRight={1}>
              <text width={3} fg={palette.accent}>
                {String(index + 1)}
              </text>
              <text wrapMode="none" fg={palette.text}>
                {clip(line, width - 2 - 3)}
              </text>
            </box>
          ))}
        </box>
      </ScreenFrame>
    );
  }

  const counter = ` ${done} / ${steps.length} · ${clock(elapsed)}`;
  const barWidth = width - 2 - [...counter].length;
  const filled = Math.round((done / Math.max(1, steps.length)) * barWidth);
  // Plain text, not small caps: an error line is something the user acts on.
  const failure = clip(error?.trim().split("\n").at(-1) ?? "", width - 2);

  return (
    <ScreenFrame
      prompt={error ? `Generating ${target} failed` : `Generating ${target}…`}
      contentRows={7}
      hint={error ? `⚠ ${failure}` : `ℹ ${smallCaps("ctrl+c aborts and keeps what's written so far")}`}
      hintColor={error ? palette.danger : palette.dim}
      hintGap={1}
      primary={error ? { label: "Exit", onPress: () => onExit(error) } : undefined}
    >
      <StepWindow steps={steps} width={width} />
      <box height={1} />
      <box flexDirection="row" width={width} paddingLeft={1} paddingRight={1}>
        <text wrapMode="none">
          <span fg={palette.accent}>{"━".repeat(filled)}</span>
          <span fg={palette.rule}>{"━".repeat(barWidth - filled)}</span>
        </text>
        <text fg={palette.subtle}>{counter}</text>
      </box>
    </ScreenFrame>
  );
}
