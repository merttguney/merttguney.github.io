import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // "/" for the user site (merttguney.github.io); the deploy workflow sets a sub-path for project repos.
  base: process.env.VITE_BASE ?? "/",
  root: rootDir,
  server: { host: true, port: 5173 },
  build: {
    outDir: "dist",
    emptyOutDir: true
  }
});
