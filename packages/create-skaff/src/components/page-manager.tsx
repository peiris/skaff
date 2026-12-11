import { useKeyboard } from "@opentui/react";
import { usePackageManagerVersions } from "@/lib/hooks/use-package-manager-versions";
import { packageManagerOptions, packageManagers } from "@/lib/package-manager";
import { palette } from "@/lib/palette";
import { smallCaps } from "@/lib/small-caps";
import { ChoiceCard } from "@/components/choice-card";
import { ScreenFrame } from "@/components/screen-frame";
import type { PageManagerProps } from "@/types/prompt-props";

export function PageManager({ packageManager, onPackageManager, onBack, onContinue }: PageManagerProps) {
  const versions = usePackageManagerVersions();
  const version = versions[packageManager];

  useKeyboard((key) => {
    const index = packageManagers.indexOf(packageManager);
    if (key.name === "right" || key.name === "l") {
      onPackageManager(packageManagers[(index + 1) % packageManagers.length]);
    } else if (key.name === "left" || key.name === "h") {
      onPackageManager(packageManagers[(index + packageManagers.length - 1) % packageManagers.length]);
    }
  });

  // The info hint and the warning hint share one shape: leading icon + small caps, one colour.
  const hint =
    version === undefined
      ? ""
      : version
        ? `ℹ ${smallCaps(`Detected ${packageManager} ${version} on this machine`)}`
        : `⚠ ${smallCaps(`${packageManager} was not found on this machine`)}`;

  return (
    <ScreenFrame
      prompt="Which package manager are you using?"
      contentRows={6}
      hint={hint}
      hintColor={version === null ? palette.warning : palette.dim}
      back={{ label: "Back", onPress: onBack }}
      primary={{ label: "Continue", onPress: onContinue }}
    >
      <box flexDirection="row" gap={2} flexShrink={0}>
        {packageManagerOptions.map((option) => (
          <ChoiceCard
            key={option.value}
            label={option.label}
            logo={option.logo}
            mark={option.mark}
            selected={packageManager === option.value}
            onPress={() => onPackageManager(option.value)}
          />
        ))}
      </box>
    </ScreenFrame>
  );
}
