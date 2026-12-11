import { shadcnPresets } from "@/lib/shadcn-presets";
import { OptionCardGrid } from "@/components/option-card-grid";
import { ScreenFrame } from "@/components/screen-frame";
import type { PageThemeProps } from "@/types/prompt-props";

// The same single column of joined radio cards as Font, all eight presets on screen at once.
// 17 rows: the frame drops the logo on a terminal shorter than 27 rows (STYLEGUIDE.md §4).
// Selected and focused are one state. No hint on this screen.
export function PageTheme({ preset, onPreset, onBack, onContinue }: PageThemeProps) {
  const pick = (index: number) => onPreset(shadcnPresets[index].value);
  return (
    <ScreenFrame
      prompt="Which shadcn/ui preset?"
      contentRows={shadcnPresets.length * 2 + 1}
      back={{ label: "Back", onPress: onBack }}
      primary={{ label: "Continue", onPress: onContinue }}
    >
      <OptionCardGrid
        kind="radio"
        items={shadcnPresets.map((option) => ({ id: option.value, label: option.label, description: option.description, selected: option.value === preset }))}
        columns={1}
        cellWidth={61}
        labelWidth={22}
        activeIndex={Math.max(0, shadcnPresets.findIndex((option) => option.value === preset))}
        onActive={pick}
        onPress={pick}
      />
    </ScreenFrame>
  );
}
