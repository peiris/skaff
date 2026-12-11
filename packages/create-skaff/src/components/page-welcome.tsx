import type { InputRenderable } from "@opentui/core";
import { useEffect, useRef } from "react";
import { palette } from "@/lib/palette";
import { smallCaps } from "@/lib/small-caps";
import { ScreenFrame } from "@/components/screen-frame";
import type { PageWelcomeProps } from "@/types/prompt-props";

const hint = `ℹ ${smallCaps("You can use . for the current folder")}`;
const rule = `⚠ ${smallCaps("Lowercase letters, numbers, dots and dashes")}`;

export function PageWelcome({ name, onName, valid, onBack, onContinue }: PageWelcomeProps) {
  const inputRef = useRef<InputRenderable>(null);

  useEffect(() => {
    inputRef.current?.gotoLineTextEnd();
  }, []);

  return (
    <ScreenFrame
      prompt="What's the project name?"
      contentRows={3}
      hint={valid ? hint : rule}
      hintColor={valid ? palette.dim : palette.danger}
      back={{ label: "Quit", onPress: onBack }}
      primary={{ label: "Continue", disabled: !valid, onPress: onContinue }}
    >
      {/* Always a full border on all four sides (STYLEGUIDE.md §5, Input). */}
      <box width={44} flexShrink={0} border borderStyle="rounded" borderColor={valid ? palette.accent : palette.danger} paddingLeft={1} paddingRight={1}>
        <input
          ref={inputRef}
          focused
          placeholder="Enter project name…"
          placeholderColor={palette.dim}
          textColor={palette.text}
          cursorColor={palette.accent}
          value={name}
          onInput={onName}
        />
      </box>
    </ScreenFrame>
  );
}
