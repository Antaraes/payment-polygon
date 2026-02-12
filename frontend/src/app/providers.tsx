"use client";

import { CreateConnectorFn, WagmiProvider, createConfig, http } from "wagmi";
import { polygonAmoy } from "wagmi/chains";
import { walletConnect, injected } from "wagmi/connectors";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useMemo } from "react";

const queryClient = new QueryClient();

export default function Providers({ children }: { children: React.ReactNode }) {
  const config = useMemo(() => {
    const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "";
    const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL;

    const connectors: CreateConnectorFn[] = [injected()];
    if (projectId) {
      connectors.push(
        walletConnect({
          projectId,
          metadata: {
            name: "Payment Polygon",
            description: "Local merchant QR payments",
            url: "https://example.com",
            icons: []
          },
          showQrModal: true
        })
      );
    }

    return createConfig({
      chains: [polygonAmoy],
      connectors,
      transports: {
        [polygonAmoy.id]: rpcUrl ? http(rpcUrl) : http()
      }
    });
  }, []);

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
