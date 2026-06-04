import { MantineProvider, Loader, Center, Text } from "@mantine/core";
import { useEffect, useState } from "react";
import { AdminPanel } from "./pages/AdminPanel";
import { PublicPortfolio } from "./pages/PublicPortfolio";
import { getPortfolio } from "./lib/api";
import type { Portfolio } from "./types";

export function App() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isAdmin = window.location.pathname.startsWith("/admin");

  useEffect(() => {
    getPortfolio()
      .then(setPortfolio)
      .catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : "Content could not be loaded.");
      });
  }, []);

  return (
    <MantineProvider
      defaultColorScheme="dark"
      theme={{
        primaryColor: "gray",
        fontFamily: "var(--font-body)",
        headings: {
          fontFamily: "var(--font-display)",
          fontWeight: "600"
        },
        defaultRadius: "md",
        colors: {
          dark: [
            "#f4f4f5",
            "#d4d4d8",
            "#a1a1aa",
            "#71717a",
            "#52525b",
            "#3f3f46",
            "#27272a",
            "#1c1c1f",
            "#141416",
            "#0c0c0d"
          ]
        }
      }}
    >
      {error ? (
        <Center h="100vh">
          <Text c="red.4">{error}</Text>
        </Center>
      ) : !portfolio ? (
        <Center h="100vh">
          <Loader color="gray" type="dots" />
        </Center>
      ) : isAdmin ? (
        <AdminPanel portfolio={portfolio} onSaved={setPortfolio} />
      ) : (
        <PublicPortfolio portfolio={portfolio} />
      )}
    </MantineProvider>
  );
}
