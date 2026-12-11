import { execFile } from "node:child_process";
import { useEffect, useState } from "react";
import { packageManagers } from "@/lib/package-manager";
import type { PackageManager } from "@/types/package-manager";

// undefined while probing, null when the binary is missing, otherwise "major.minor".
export type PackageManagerVersions = Partial<Record<PackageManager, string | null>>;

const probe = (name: PackageManager) =>
  new Promise<string | null>((resolve) => {
    execFile(name, ["--version"], { timeout: 4000, shell: process.platform === "win32" }, (error, stdout) => {
      resolve(error ? null : (/(\d+\.\d+)/.exec(stdout)?.[1] ?? null));
    });
  });

export function usePackageManagerVersions() {
  const [versions, setVersions] = useState<PackageManagerVersions>({});

  useEffect(() => {
    let active = true;
    for (const name of packageManagers) {
      probe(name).then((version) => {
        if (active) {
          setVersions((current) => ({ ...current, [name]: version }));
        }
      });
    }
    return () => {
      active = false;
    };
  }, []);

  return versions;
}
