import { useImageProtocol } from "@/lib/hooks/use-image-protocol";
import { palette } from "@/lib/palette";
import type { ChoiceCardProps } from "@/types/prompt-props";

// Rule: every choice card is exactly 14 × 6 cells on every screen. The logo is 4 × 2 on interior
// rows 2–3 (row 1 is left to the marker), the label is on row 4.
// Focused and selected are one state (STYLEGUIDE.md §5, Choice cards).
const cardWidth = 14;
const cardHeight = 6;
const logoRows = 2;
export function ChoiceCard({ label, logo, mark, selected, onPress }: ChoiceCardProps) {
  // The PNG needs real pixels (Kitty or Sixel). Everywhere else the logo is the block-character mark.
  const pixels = useImageProtocol() !== "blocks";

  return (
    <box
      width={cardWidth}
      height={cardHeight}
      flexShrink={0}
      border
      borderStyle="rounded"
      borderColor={selected ? palette.accent : palette.rule}
      onMouseDown={() => onPress()}
    >
      {/* The fill sits inside the border: a background on the bordered box itself bleeds half a cell past the line. */}
      <box flexGrow={1} flexDirection="column" alignItems="center" backgroundColor={selected ? palette.surface : "transparent"}>
        <box height={1} flexShrink={0} />
        {pixels ? (
          <image source={logo} width={logoRows * 2} height={logoRows} fit="fit" protocol="auto" />
        ) : (
          mark.map((row, index) => (
            <text key={index} fg={palette.text}>
              {row}
            </text>
          ))
        )}
        <text>{selected ? <strong fg={palette.text}>{label}</strong> : <span fg={palette.subtle}>{label}</span>}</text>
        <text position="absolute" top={0} right={1} fg={selected ? palette.accent : palette.dim}>
          {selected ? "●" : "○"}
        </text>
      </box>
    </box>
  );
}
