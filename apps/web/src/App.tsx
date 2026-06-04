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
        primaryColor: "teal",
        fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
        headings: { fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" },
        radius: { md: "8px", lg: "8px", xl: "8px" }
      }}
    >
      {error ? (
        <Center h="100vh">
          <Text c="red.3">{error}</Text>
        </Center>
      ) : !portfolio ? (
        <Center h="100vh">
          <Loader color="lime" />
        </Center>
      ) : isAdmin ? (
        <AdminPanel portfolio={portfolio} onSaved={setPortfolio} />
      ) : (
        <PublicPortfolio portfolio={portfolio} />
      )}
    </MantineProvider>
  );
}
