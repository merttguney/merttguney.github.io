import type { Portfolio } from "./types";

export async function getPortfolio() {
  const response = await fetch("/api/portfolio");

  if (!response.ok) {
    throw new Error("Portfolio içeriği yüklenemedi.");
  }

  return (await response.json()) as Portfolio;
}

export async function savePortfolio(portfolio: Portfolio, token: string) {
  const response = await fetch("/api/portfolio", {
    method: "PUT",
    headers: {
      "content-type": "application/json",
      "x-admin-token": token
    },
    body: JSON.stringify(portfolio)
  });

  if (!response.ok) {
    const payload = (await response.json()) as { error?: string };
    throw new Error(payload.error ?? "Kaydetme başarısız.");
  }

  return (await response.json()) as Portfolio;
}
