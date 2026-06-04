import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.VITE_BASE ?? "/";

function adminRoutePlugin() {
  return {
    name: "admin-route",
    configureServer(server: { middlewares: { use: (fn: (req: { url?: string }, _res: unknown, next: () => void) => void) => void } }) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === "/admin" || req.url?.startsWith("/admin/")) {
          req.url = "/admin.html";
        }
        next();
      });
    }
  };
}

export default defineConfig({
  base,
  root: rootDir,
  appType: "mpa",
  plugins: [react(), adminRoutePlugin()],
  resolve: {
    alias: {
      "@shared": path.resolve(rootDir, "../../packages/shared/src")
    }
  },
  json: {
    stringify: false
  },
  server: {
    fs: {
      allow: [path.resolve(rootDir, "../..")]
    },
    host: true,
    proxy: {
      "/api": {
        target: process.env.VITE_API_PROXY_TARGET ?? "http://127.0.0.1:4000",
        changeOrigin: true
      },
      "/assets": {
        target: process.env.VITE_API_PROXY_TARGET ?? "http://127.0.0.1:4000",
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(rootDir, "index.html"),
        admin: path.resolve(rootDir, "admin.html")
      }
    }
  }
});
