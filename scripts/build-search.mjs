import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const root = "dist";
const sections = ["blog", "projects"];
const hasEntries = sections.some((section) =>
  readdirSync(`${root}/${section}`, { recursive: true })
    .some((file) => file !== "index.html" && file.endsWith(".html")),
);
if (hasEntries) {
  const bin = process.platform === "win32" ? "pagefind.cmd" : "pagefind";
  const output = spawnSync(bin, ["--site", root], { stdio: "inherit", shell: process.platform === "win32" });
  if (output.error) throw output.error;
  process.exitCode = output.status ?? 1;
}
