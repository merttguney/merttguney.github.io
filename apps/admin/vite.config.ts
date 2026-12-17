import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

// Admin panel: separate app and separate origin (Netlify) from the public site.
export default defineConfig({
  root: rootDir,
  server: { host: true, port: 5174, fs: { allow: [path.resolve(rootDir, "../..")] } },
  build: { outDir: "dist", emptyOutDir: true }
});
