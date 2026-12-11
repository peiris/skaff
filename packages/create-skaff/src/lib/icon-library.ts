import hugeiconsLogo from "../../assets/logos/mono/hugeicons.png";
import lucideLogo from "../../assets/logos/mono/lucide.png";
import type { IconLibrary, IconLibraryMeta } from "@/types/icon-library";

// Block-character marks (2 rows, like the package managers) for terminals without pixel graphics.
export const iconLibraryMeta: Record<IconLibrary, IconLibraryMeta> = {
  lucide: { label: "Lucide", description: "lucide-react · 1,500+ icons", url: "https://lucide.dev", packages: ["lucide-react"], logo: lucideLogo, mark: ["▟▀▀▙", "▜▄▟▘"] },
  hugeicons: {
    label: "Hugeicons",
    description: "@hugeicons/react + free icon set",
    url: "https://hugeicons.com",
    packages: ["@hugeicons/react", "@hugeicons/core-free-icons"],
    logo: hugeiconsLogo,
    mark: ["▟██▙", "▜▄▄▛"],
  },
};

export const iconLibraries = (Object.keys(iconLibraryMeta) as IconLibrary[]).map((value) => ({ value, ...iconLibraryMeta[value] }));
