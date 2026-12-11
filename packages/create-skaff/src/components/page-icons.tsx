import { useKeyboard } from "@opentui/react";
import { iconLibraries } from "@/lib/icon-library";
import { ChoiceCard } from "@/components/choice-card";
import { ScreenFrame } from "@/components/screen-frame";
import type { PageIconsProps } from "@/types/prompt-props";

const values = iconLibraries.map((option) => option.value);

// No hint on this screen (STYLEGUIDE.md §4): the cards say everything.
export function PageIcons({ iconLibrary, onIconLibrary, onBack, onContinue }: PageIconsProps) {
  useKeyboard((key) => {
    const index = values.indexOf(iconLibrary);
    if (key.name === "right" || key.name === "l") {
      onIconLibrary(values[(index + 1) % values.length]);
    } else if (key.name === "left" || key.name === "h") {
      onIconLibrary(values[(index + values.length - 1) % values.length]);
    }
  });

  return (
    <ScreenFrame prompt="Which icon library do you want?" contentRows={6} back={{ label: "Back", onPress: onBack }} primary={{ label: "Continue", onPress: onContinue }}>
      <box flexDirection="row" gap={2} flexShrink={0}>
        {iconLibraries.map((option) => (
          <ChoiceCard
            key={option.value}
            label={option.label}
            logo={option.logo}
            mark={option.mark}
            selected={iconLibrary === option.value}
            onPress={() => onIconLibrary(option.value)}
          />
        ))}
      </box>
    </ScreenFrame>
  );
}
