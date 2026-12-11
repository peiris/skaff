import { fonts } from "@/lib/font";
import { OptionCardGrid } from "@/components/option-card-grid";
import { ScreenFrame } from "@/components/screen-frame";
import type { PageFontProps } from "@/types/prompt-props";

const columns = 1;

// Same single column of joined cards as Features, names only, all nine on screen at once.
// 19 rows: the frame drops the logo on a terminal shorter than 29 rows (STYLEGUIDE.md §4).
// Selected and focused are one state. No hint on this screen.
export function PageFont({ font, onFont, onBack, onContinue }: PageFontProps) {
  const pick = (index: number) => onFont(fonts[index].value);
  return (
    <ScreenFrame
      prompt="Which font do you want to use?"
      contentRows={Math.ceil(fonts.length / columns) * 2 + 1}
      back={{ label: "Back", onPress: onBack }}
      primary={{ label: "Continue", onPress: onContinue }}
    >
      <OptionCardGrid
        kind="radio"
        items={fonts.map((option) => ({ id: option.value, label: option.label, selected: option.value === font }))}
        columns={columns}
        cellWidth={61}
        labelWidth={22}
        activeIndex={Math.max(0, fonts.findIndex((option) => option.value === font))}
        onActive={pick}
        onPress={pick}
      />
    </ScreenFrame>
  );
}
