import { useKeyboard, useRenderer } from "@opentui/react";
import { useState } from "react";
import { defaultFeatureIds } from "@/lib/features";
import { displayPath } from "@/lib/utils/display-path";
import { isValidProjectName } from "@/lib/utils/is-valid-project-name";
import { launchPackageManager } from "@/lib/utils/launch-package-manager";
import { nextSteps } from "@/lib/utils/next-steps";
import { pagesFor } from "@/lib/wizard-pages";
import { PageFeatures } from "@/components/page-features";
import { PageFont } from "@/components/page-font";
import { PageIcons } from "@/components/page-icons";
import { PageManager } from "@/components/page-manager";
import { PageProgress } from "@/components/page-progress";
import { PageReview } from "@/components/page-review";
import { PageTheme } from "@/components/page-theme";
import { PageWelcome } from "@/components/page-welcome";
import type { FeatureId } from "@/types/feature";
import type { Font } from "@/types/font";
import type { IconLibrary } from "@/types/icon-library";
import type { PackageManager } from "@/types/package-manager";
import type { WizardAppProps } from "@/types/prompt-props";
import type { ScaffoldConfig } from "@/types/scaffold-config";
import type { Screen } from "@/types/screen";
import type { ShadcnPreset } from "@/types/shadcn-preset";

// Nine centred one-question screens, 80×24 (STYLEGUIDE.md §4).
export function WizardApp({ initialName, cwd, dryRun }: WizardAppProps) {
  const renderer = useRenderer();
  const [screen, setScreen] = useState<Screen>("project");
  const [name, setName] = useState(initialName);
  const [packageManager, setPackageManager] = useState<PackageManager>(launchPackageManager);
  const [iconLibrary, setIconLibrary] = useState<IconLibrary>("lucide");
  const [font, setFont] = useState<Font>("geist");
  const [features, setFeatures] = useState<FeatureId[]>(defaultFeatureIds);
  const [shadcnPreset, setShadcnPreset] = useState<ShadcnPreset>("maia");

  const pages = pagesFor(features);
  const index = Math.max(0, pages.indexOf(screen as (typeof pages)[number]));
  const normalizedName = name.trim() || ".";
  const canContinue = screen !== "project" || isValidProjectName(normalizedName);
  const config: ScaffoldConfig = {
    name: normalizedName,
    packageManager,
    cwd,
    features: new Set(features),
    iconLibrary,
    font,
    shadcnPreset,
    dryRun,
  };

  const exit = (afterword?: string, code = 0) => {
    renderer.destroy();
    if (afterword) {
      process.stdout.write(`\n${afterword}\n`);
    }
    process.exit(code);
  };

  const next = () => {
    if (!canContinue) {
      return;
    }
    setScreen(index === pages.length - 1 ? "progress" : pages[index + 1]);
  };
  const back = () => {
    if (index === 0) {
      exit();
    } else {
      setScreen(pages[index - 1]);
    }
  };

  useKeyboard((key) => {
    if (screen === "progress") {
      return;
    }
    // q quits and Backspace goes back, except on the first screen where both edit the name.
    if (key.name === "q" && screen !== "project") {
      exit();
    } else if (key.name === "escape" || (key.name === "backspace" && screen !== "project")) {
      back();
    } else if (key.name === "return") {
      next();
    }
  });

  const finish = (error?: string) => {
    if (error) {
      exit(`skaff failed.\n\n${error}`, 1);
      return;
    }
    const lines = config.dryRun
      ? ["skaff dry run finished. Nothing was written."]
      : [
          `skaff finished. Your app is in ${config.name === "." ? displayPath(cwd) : config.name}`,
          "",
          ...nextSteps(config).flatMap((step, position) => [
            `${position + 1}. ${step.command ?? step.title}`,
            ...(step.providers ?? []).flatMap((provider) => [
              `   ${provider.label}: ${provider.envPrefix}_CLIENT_ID, ${provider.envPrefix}_CLIENT_SECRET`,
              `   console  ${provider.console}`,
              `   callback http://localhost:3000/api/auth/callback/${provider.id}`,
            ]),
          ]),
        ];
    exit(lines.join("\n"));
  };

  switch (screen) {
    case "project":
      return <PageWelcome name={name} onName={setName} valid={canContinue} onBack={back} onContinue={next} />;
    case "manager":
      return <PageManager packageManager={packageManager} onPackageManager={setPackageManager} onBack={back} onContinue={next} />;
    case "icons":
      return <PageIcons iconLibrary={iconLibrary} onIconLibrary={setIconLibrary} onBack={back} onContinue={next} />;
    case "font":
      return <PageFont font={font} onFont={setFont} onBack={back} onContinue={next} />;
    case "features":
      return <PageFeatures features={features} onFeatures={setFeatures} onBack={back} onContinue={next} />;
    case "theme":
      return <PageTheme preset={shadcnPreset} onPreset={setShadcnPreset} onBack={back} onContinue={next} />;
    case "review":
      return <PageReview config={config} onBack={back} onContinue={next} />;
    case "progress":
      return <PageProgress config={config} onExit={finish} />;
  }
}
