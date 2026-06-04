import type { Portfolio } from "../types";

export async function getPortfolio() {
  const response = await fetch("/api/portfolio");

  if (!response.ok) {
    throw new Error("Portfolio content could not be loaded.");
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
    throw new Error(payload.error ?? "Portfolio content could not be saved.");
  }

  return (await response.json()) as Portfolio;
}
