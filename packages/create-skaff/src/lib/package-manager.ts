import bunLogo from "../../assets/logos/mono/bun.png";
import npmLogo from "../../assets/logos/mono/npm.png";
import pnpmLogo from "../../assets/logos/mono/pnpm.png";
import yarnLogo from "../../assets/logos/mono/yarn-cat-outline.png";
import type { PackageManager, PackageManagerCommands, PackageManagerMeta } from "@/types/package-manager";

export const packageManagers: PackageManager[] = ["pnpm", "bun", "npm", "yarn"];

// Each logo redrawn in block characters (2 rows) for terminals without pixel graphics, where a
// downscaled PNG turns into a solid white slab. Pixel-capable terminals get the PNG instead.
const marks: Record<PackageManager, string[]> = {
  pnpm: ["▀ ▀ ▀", "▄ █ █"],
  bun: ["▗▟██▙▖", "▝▜▄▄▛▘"],
  npm: ["█▀▀█", "▀  ▀"],
  yarn: [" ▟█▙ ▗", "▟███▙▛"],
};

export const packageManagerMeta: Record<PackageManager, PackageManagerMeta> = {
  pnpm: { label: "pnpm", description: "Fast and strict", logo: pnpmLogo, mark: marks.pnpm },
  bun: { label: "bun", description: "Fastest installs", logo: bunLogo, mark: marks.bun },
  npm: { label: "npm", description: "Ships with Node", logo: npmLogo, mark: marks.npm },
  yarn: { label: "yarn", description: "Workspaces veteran", logo: yarnLogo, mark: marks.yarn },
};

export const packageManagerOptions = packageManagers.map((value) => ({ value, ...packageManagerMeta[value] }));

export const packageManagerCommands: Record<PackageManager, PackageManagerCommands> = {
  pnpm: { dlx: ["pnpm", "dlx"], exec: ["pnpm", "exec"], add: ["pnpm", "add"], addDev: ["pnpm", "add", "-D"], run: "pnpm", createNextFlag: "--use-pnpm" },
  bun: { dlx: ["bunx"], exec: ["bunx"], add: ["bun", "add"], addDev: ["bun", "add", "-d"], run: "bun run", createNextFlag: "--use-bun" },
  npm: { dlx: ["npx", "-y"], exec: ["npx"], add: ["npm", "install"], addDev: ["npm", "install", "-D"], run: "npm run", createNextFlag: "--use-npm" },
  // Yarn 1 has no dlx, so one-off CLIs go through npx; local binaries run as `yarn <bin>` in every Yarn version.
  yarn: { dlx: ["npx", "-y"], exec: ["yarn"], add: ["yarn", "add"], addDev: ["yarn", "add", "-D"], run: "yarn", createNextFlag: "--use-yarn" },
};
