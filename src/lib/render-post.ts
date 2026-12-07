import path from "node:path";
import { render } from "./obsidian-render.mjs";

// Vite emits local Markdown images with the site's other static assets.
const images = import.meta.glob<string>(
  "/src/content/**/*.{png,jpg,jpeg,gif,webp,svg,avif}",
  { eager: true, query: "?url", import: "default" },
);

export function renderPost(body: string, filePath: string) {
  const sourcePath = `/${path.relative(process.cwd(), filePath)}`;
  return render(body, (target: string) => {
    if (/^https?:\/\//i.test(target)) return target;
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("//")) return null;
    const localPath = path.posix.normalize(path.posix.join(path.posix.dirname(sourcePath), target));
    return images[localPath] ?? `/${target.replace(/^\/+/, "")}`;
  });
}
