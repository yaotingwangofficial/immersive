import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  rmSync,
  writeFileSync
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const websiteDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = resolve(websiteDir, "..");
const outputDir = resolve(websiteDir, "out");
const docsDir = resolve(repoDir, "docs");

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const build = spawnSync(npmCommand, ["exec", "--", "next", "build"], {
  cwd: websiteDir,
  env: { ...process.env, GITHUB_PAGES: "true", NEXT_PUBLIC_BASE_PATH: "/immersive" },
  stdio: "inherit",
  shell: process.platform === "win32"
});

if (build.error) {
  throw build.error;
}

if (build.status !== 0) {
  process.exit(build.status ?? 1);
}

if (!existsSync(outputDir)) {
  throw new Error("Next.js static export did not produce website/out.");
}

rmSync(docsDir, { recursive: true, force: true });
mkdirSync(docsDir, { recursive: true });
cpSync(outputDir, docsDir, { recursive: true });
const mediaDir = resolve(docsDir, "media");
mkdirSync(mediaDir, { recursive: true });
for (const clip of ["orchestra.mp4", "seaside.mp4", "square.mp4", "cabin.mp4", "concert.mp4", "standoff.mp4"]) {
  cpSync(resolve(repoDir, "OmniMerse/assets", clip), resolve(mediaDir, clip));
}
writeFileSync(resolve(docsDir, ".nojekyll"), "");

console.log("GitHub Pages site generated at repository-root docs/.");
