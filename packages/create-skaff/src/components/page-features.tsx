import { useKeyboard } from "@opentui/react";
import { useState } from "react";
import { allFeatures, defaultFeatureIds } from "@/lib/features";
import { palette } from "@/lib/palette";
import { smallCaps } from "@/lib/small-caps";
import { OptionCardGrid } from "@/components/option-card-grid";
import { ScreenFrame } from "@/components/screen-frame";
import type { FeatureId } from "@/types/feature";
import type { PageFeaturesProps } from "@/types/prompt-props";

const everything = allFeatures.map((feature) => feature.id);

// Every feature is on screen at once: one column of joined cards, 2 rows each + 1 closing line.
export function PageFeatures({ features, onFeatures, onBack, onContinue }: PageFeaturesProps) {
  const [focus, setFocus] = useState(0);

  const toggle = (id: FeatureId) => {
    const selected = new Set(features);
    if (selected.has(id)) {
      selected.delete(id);
    } else {
      if (id === "shadcn") selected.delete("ui-sdk");
      if (id === "ui-sdk") selected.delete("shadcn");
      selected.add(id);
    }
    onFeatures(everything.filter((item) => selected.has(item)));
  };

  useKeyboard((key) => {
    if (key.name === "space") {
      toggle(everything[focus]);
    } else if (key.name === "a") {
      onFeatures(features.includes("ui-sdk") ? everything.filter((id) => id !== "shadcn") : defaultFeatureIds);
    } else if (key.name === "n") {
      onFeatures([]);
    }
  });

  // The key is written like the button keys ([Esc]) and one step brighter than the sentence.
  const hint = (
    <>
      {`ℹ ${smallCaps("Press")} `}
      <span fg={palette.subtle}>[Space]</span>
      {` ${smallCaps("to select items")}`}
    </>
  );

  return (
    <ScreenFrame
      prompt="What should we set up?"
      contentRows={allFeatures.length * 2 + 1}
      hint={hint}
      back={{ label: "Back", onPress: onBack }}
      primary={{ label: "Continue", onPress: onContinue }}
    >
      <OptionCardGrid
        kind="checkbox"
        items={allFeatures.map((feature) => ({ ...feature, selected: features.includes(feature.id) }))}
        columns={1}
        cellWidth={61}
        labelWidth={22}
        activeIndex={focus}
        onActive={setFocus}
        onPress={(index) => {
          setFocus(index);
          toggle(everything[index]);
        }}
      />
    </ScreenFrame>
  );
}
