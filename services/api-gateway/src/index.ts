import cors from "cors";
import express from "express";

const app = express();
const port = Number(process.env.API_GATEWAY_PORT ?? 4000);
const contentServiceUrl = process.env.CONTENT_SERVICE_URL ?? "http://localhost:4100";

app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/assets", express.static("assets"));

async function forward(path: string, init?: RequestInit) {
  const response = await fetch(`${contentServiceUrl}${path}`, init);
  const payload = (await response.json()) as { error?: string };

  if (!response.ok) {
    throw new Error(payload.error ?? "Upstream service error");
  }

  return payload;
}

app.get("/health", async (_req, res, next) => {
  try {
    const content = await forward("/health");
    res.json({ service: "api-gateway", status: "ok", upstream: content });
  } catch (error) {
    next(error);
  }
});

app.get("/api/portfolio", async (_req, res, next) => {
  try {
    res.json(await forward("/portfolio"));
  } catch (error) {
    next(error);
  }
});

app.put("/api/portfolio", async (req, res, next) => {
  try {
    res.json(
      await forward("/portfolio", {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          "x-admin-token": req.header("x-admin-token") ?? ""
        },
        body: JSON.stringify(req.body)
      })
    );
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  res.status(500).json({ error: message });
});

app.listen(port, () => {
  console.log(`api-gateway listening on http://localhost:${port}`);
});
