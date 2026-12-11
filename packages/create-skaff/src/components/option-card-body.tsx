import { palette } from "@/lib/palette";
import { smallCaps } from "@/lib/small-caps";
import { clip } from "@/lib/utils/clip";
import type { OptionCardBodyProps } from "@/types/prompt-props";

const markers = { radio: ["●", "○"], checkbox: ["◼", "◻"] } as const;

// The one content row of an option card: 1 col padding · 3-col marker lane · fixed label lane ·
// optional description, right-aligned, in small caps and dim (the smallest, most muted text). `width` is the interior width, between the border lines.
export function OptionCardBody({ kind, label, description, labelWidth, width, selected, active, hovered }: OptionCardBodyProps) {
  // Hover brightens the label and an empty marker one step; it never fills (see option-card-grid).
  const labelColor = selected || active || hovered ? palette.text : palette.subtle;
  const title = clip(label, labelWidth);
  const blurb = description ? clip(description, width - 2 - 3 - labelWidth) : "";
  return (
    <box flexGrow={1} height={1} flexDirection="row" paddingLeft={1} paddingRight={1}>
      <text width={3} fg={selected ? palette.accent : hovered ? palette.subtle : palette.dim}>
        {markers[kind][selected ? 0 : 1]}
      </text>
      <text width={blurb ? labelWidth : undefined} wrapMode="none">
        {active ? <strong fg={labelColor}>{title}</strong> : <span fg={labelColor}>{title}</span>}
      </text>
      {blurb ? (
        <box flexGrow={1} height={1} flexDirection="row" justifyContent="flex-end">
          <text wrapMode="none" fg={palette.dim}>
            {smallCaps(blurb)}
          </text>
        </box>
      ) : null}
    </box>
  );
}
