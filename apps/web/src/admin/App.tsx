import { Center, Loader, MantineProvider, Text } from "@mantine/core";
import { useEffect, useState } from "react";
import { AdminPanel } from "./AdminPanel";
import { getPortfolio } from "./api";
import type { Portfolio } from "./types";

export function App() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getPortfolio()
      .then(setPortfolio)
      .catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : "İçerik yüklenemedi.");
      });
  }, []);

  return (
    <MantineProvider
      defaultColorScheme="dark"
      theme={{
        primaryColor: "gray",
        fontFamily: "var(--font-body, system-ui, sans-serif)",
        defaultRadius: "md"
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
      ) : (
        <AdminPanel portfolio={portfolio} onSaved={setPortfolio} />
      )}
    </MantineProvider>
  );
}
