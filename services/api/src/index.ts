import cors from "cors";
import express from "express";
import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Portfolio } from "../../../packages/shared/src/schema.js";
import { portfolioSchema } from "../../../packages/shared/src/schema.js";

const app = express();
const port = Number(process.env.API_PORT ?? 4000);
const adminToken = process.env.ADMIN_TOKEN ?? "dev-admin-token";
const documentId = process.env.PORTFOLIO_DOCUMENT_ID ?? "main";
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase =
  supabaseUrl && supabaseServiceKey ? createClient(supabaseUrl, supabaseServiceKey) : null;
function resolveRoot() {
  if (process.env.APP_ROOT) {
    return path.resolve(process.env.APP_ROOT);
  }

  let current = path.dirname(fileURLToPath(import.meta.url));
  while (current !== path.dirname(current)) {
    if (existsSync(path.join(current, "package.json")) && existsSync(path.join(current, "data", "portfolio.json"))) {
      return current;
    }
    current = path.dirname(current);
  }

  throw new Error("Could not resolve repository root");
}

const root = resolveRoot();
const dataFile = path.join(root, "data", "portfolio.json");
const assetsDir = path.join(root, "assets");

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/assets", express.static(assetsDir));

async function readPortfolio() {
  if (supabase) {
    const { data, error } = await supabase
      .from("portfolio_documents")
      .select("content")
      .eq("id", documentId)
      .single();

    if (error) {
      throw error;
    }

    return portfolioSchema.parse(data.content);
  }

  const raw = await readFile(dataFile, "utf-8");
  return portfolioSchema.parse(JSON.parse(raw));
}

async function writePortfolio(portfolio: Portfolio) {
  if (supabase) {
    const { error } = await supabase.from("portfolio_documents").upsert({
      id: documentId,
      content: portfolio,
      updated_at: new Date().toISOString()
    });

    if (error) {
      throw error;
    }

    return;
  }

  await writeFile(dataFile, `${JSON.stringify(portfolio, null, 2)}\n`, "utf-8");
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = req.header("x-admin-token");

  if (token !== adminToken) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  next();
}

app.get("/health", (_req, res) => {
  res.json({ service: "api", status: "ok" });
});

app.get("/api/portfolio", async (_req, res, next) => {
  try {
    res.json(await readPortfolio());
  } catch (error) {
    next(error);
  }
});

app.put("/api/portfolio", requireAdmin, async (req, res, next) => {
  try {
    const portfolio = portfolioSchema.parse(req.body);
    await writePortfolio(portfolio);
    res.json(portfolio);
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  res.status(500).json({ error: message });
});

app.listen(port, () => {
  console.log(`api listening on http://localhost:${port}`);
});
