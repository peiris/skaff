import { access, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { packageManagerCommands } from "@/lib/package-manager";
import rulesTemplate from "@/templates/agent-rules.md" with { type: "text" };
import ultraciteTemplate from "@/templates/ultracite-rules.md" with { type: "text" };
import type { FeatureId } from "@/types/feature";
import type { ScaffoldConfig } from "@/types/scaffold-config";

const exists = (path: string) =>
  access(path).then(
    () => true,
    () => false,
  );

// Rule sections that only apply when their feature was picked.
const featureSections: [FeatureId, string][] = [
  ["shadcn", "Use the registry before writing a primitive"],
  ["shadcn", "A Button that navigates is a Link"],
  ["shadcn", "Size comes from the size prop"],
  ["shadcn", "Base UI components"],
  ["ui-sdk", "UI SDK components"],
  ["nuqs", "URL state goes through nuqs"],
  ["drizzle", "Database access goes through Drizzle"],
];

const dropSection = (text: string, heading: string) => text.replace(new RegExp(`### ${heading}[\\s\\S]*?(?=\\n### |\\n## )`), "");

export async function writeAgentConfig(projectDir: string, config: ScaffoldConfig): Promise<void> {
  const pm = packageManagerCommands[config.packageManager];
  const fill = (template: string) =>
    template
      .replaceAll("{{dlx}}", pm.dlx.join(" "))
      .replaceAll("{{exec}}", pm.exec.join(" "))
      .replaceAll("{{shadcnStyle}}", `base-${config.shadcnPreset}`)
      .replaceAll("{{run}}", pm.run);
  const rules = [
    fill(featureSections.reduce((text, [feature, heading]) => (config.features.has(feature) ? text : dropSection(text, heading)), rulesTemplate)),
    fill(ultraciteTemplate),
  ]
    .map((section) => section.trim())
    .join("\n\n");
  const agentsPath = join(projectDir, "AGENTS.md");
  const claudePath = join(projectDir, "CLAUDE.md");
  const current = (await exists(agentsPath)) ? await readFile(agentsPath, "utf8") : "";
  if (!current.includes(rules)) {
    await writeFile(agentsPath, current ? `${current.trimEnd()}\n\n${rules}\n` : `${rules}\n`);
  }
  if (!(await exists(claudePath))) {
    await writeFile(claudePath, "@AGENTS.md\n");
  }
}
