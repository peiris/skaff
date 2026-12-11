import { useState } from "react";
import { palette } from "@/lib/palette";
import type { UiButtonProps } from "@/types/prompt-props";

// Terminal.app draws block glyphs with visible seams, so there the large button keeps its 3-row
// footprint but only fills the label row.
const seamlessBlocks = process.env.TERM_PROGRAM !== "Apple_Terminal";

const colors = {
  primary: { bg: palette.accent, hover: palette.accentHover, fg: palette.accentInk, kbd: palette.accentInk },
  secondary: { bg: palette.surface, hover: palette.rule, fg: palette.text, kbd: palette.subtle },
  ghost: { bg: "transparent", hover: palette.surface, fg: palette.subtle, kbd: palette.dim },
} as const;

// shadcn Button: compact = 1 row, large = 3 rows (▄ row · label row · ▀ row). The key prefix
// (`[Esc]`) is muted on secondary buttons (STYLEGUIDE.md §5, Button).
export function UiButton({ label, kbd, variant, size = "compact", disabled, onPress }: UiButtonProps) {
  const [hovered, setHovered] = useState(false);
  const color = colors[variant];
  const background = disabled ? palette.surface : hovered ? color.hover : color.bg;
  const foreground = disabled ? palette.dim : color.fg;
  const padding = size === "large" ? 3 : 2;
  const handlers = {
    onMouseDown: () => {
      if (!disabled) {
        onPress();
      }
    },
    onMouseOver: () => setHovered(true),
    onMouseOut: () => setHovered(false),
  };
  const face = (
    <box paddingLeft={padding} paddingRight={padding} backgroundColor={background} {...(size === "large" ? {} : handlers)}>
      <text>
        {kbd ? <strong fg={disabled ? palette.dim : color.kbd}>{`${kbd} `}</strong> : null}
        <strong fg={foreground}>{label}</strong>
      </text>
    </box>
  );

  if (size === "compact") {
    return face;
  }

  // 3 rows of cells, 2 rows visible: half blocks above and below the label row.
  const width = [...(kbd ? `${kbd} ${label}` : label)].length + padding * 2;
  return (
    <box flexDirection="column" flexShrink={0} {...handlers}>
      <text fg={background}>{seamlessBlocks ? "▄".repeat(width) : " "}</text>
      {face}
      <text fg={background}>{seamlessBlocks ? "▀".repeat(width) : " "}</text>
    </box>
  );
}
