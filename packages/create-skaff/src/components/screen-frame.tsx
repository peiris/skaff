import { useTerminalDimensions } from "@opentui/react";
import { palette } from "@/lib/palette";
import { version } from "@/lib/version";
import { UiButton } from "@/components/ui-button";
import type { ScreenFrameProps } from "@/types/prompt-props";

// Logo 2 + version 1 (STYLEGUIDE.md §4).
const logoRows = 3;
// Prompt 1 + gap 1.
const promptRows = 2;

// The one frame every screen uses, centred horizontally and aligned to the top: logo, prompt, content, hint, buttons.
export function ScreenFrame({ prompt, contentRows, hint, hintColor = palette.dim, hintGap = 0, back, primary, children }: ScreenFrameProps) {
  const hintRows = hint === undefined ? 0 : hintGap + 1;
  const buttonRows = back || primary ? 3 : 0;
  // Top-aligned: the block starts one row from the top (flush when the screen has no row to spare),
  // so the logo never moves between screens of different heights. Spare rows stay below.
  const { height } = useTerminalDimensions();
  // The gaps under the logo and above the buttons are 2 rows; a tall screen (Features) gives one
  // row of each back when the terminal is too short, so everything still shows at once at 80×24.
  // A screen too tall even for that (Font, 19 rows) drops the logo and, last, the button gap.
  const body = promptRows + contentRows + hintRows + buttonRows;
  const showLogo = height >= body + logoRows + 1 + (buttonRows ? 1 : 0);
  const spare = height - body - (showLogo ? logoRows : 0);
  const logoGap = showLogo ? (spare >= 4 ? 2 : 1) : 0;
  const actionGap = buttonRows ? (showLogo ? (spare >= 3 ? 2 : 1) : Math.min(1, Math.max(0, spare))) : 0;
  const paddingTop = spare - logoGap - actionGap >= 1 ? 1 : 0;

  return (
    <box width="100%" height="100%" flexDirection="column" alignItems="center" paddingTop={paddingTop}>
      {showLogo ? (
        <>
          <ascii-font text="SKAFF" font="tiny" color={palette.text} />
          <text fg={palette.dim}>{version}</text>
          <box height={logoGap} flexShrink={0} />
        </>
      ) : null}
      <text>
        <strong fg={palette.text}>{prompt}</strong>
      </text>
      <box height={1} flexShrink={0} />
      {children}
      {hint === undefined ? null : (
        <text marginTop={hintGap} fg={hintColor}>
          {hint || " "}
        </text>
      )}
      {buttonRows ? (
        <box marginTop={actionGap} flexDirection="row" gap={2} flexShrink={0}>
          {back ? <UiButton size="large" variant="secondary" kbd="[Esc]" label={back.label} onPress={back.onPress} /> : null}
          {primary ? <UiButton size="large" variant="primary" label={`${primary.label} ↵`} disabled={primary.disabled} onPress={primary.onPress} /> : null}
        </box>
      ) : null}
    </box>
  );
}
