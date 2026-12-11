import { palette } from "@/lib/palette";
import { clip } from "@/lib/utils/clip";
import type { StepWindowProps } from "@/types/prompt-props";
import type { StepState } from "@/types/step-state";

const rows = 5;
const marks: Record<StepState["status"], { glyph: string; color: string }> = {
  pending: { glyph: "○", color: palette.dim },
  running: { glyph: "◐", color: palette.accent },
  done: { glyph: "✓", color: palette.success },
  failed: { glyph: "⚠", color: palette.danger },
};

// A 5-row window over the step list, kept centred on the running step (STYLEGUIDE.md §5, Step window).
export function StepWindow({ steps, width }: StepWindowProps) {
  const current = Math.max(0, steps.findIndex((step) => step.status === "running" || step.status === "failed"));
  const start = Math.max(0, Math.min(steps.length - rows, current - 2));
  const visible = steps.slice(start, start + rows);

  return (
    <box flexDirection="column" width={width} flexShrink={0}>
      {visible.map((step) => {
        const active = step.status === "running" || step.status === "failed";
        const mark = marks[step.status];
        const detail = clip(step.status === "done" && step.seconds !== null ? `${step.seconds.toFixed(1)}s` : active ? step.lastLine || step.detail : "", width - 2 - 3 - 22);
        const label = clip(step.label, 21);
        return (
          <box key={step.id} flexDirection="row" height={1} paddingLeft={1} paddingRight={1} backgroundColor={active ? palette.surface : "transparent"}>
            <text width={3} fg={mark.color}>
              {mark.glyph}
            </text>
            <text width={22} wrapMode="none">
              {active ? <strong fg={palette.text}>{label}</strong> : <span fg={step.status === "pending" ? palette.dim : palette.subtle}>{label}</span>}
            </text>
            <text wrapMode="none" fg={active ? palette.subtle : palette.dim}>
              {detail}
            </text>
          </box>
        );
      })}
      {/* Pad to a fixed height so the frame never shifts while steps run. */}
      {Array.from({ length: rows - visible.length }, (_, index) => (
        <box key={index} height={1} />
      ))}
    </box>
  );
}
