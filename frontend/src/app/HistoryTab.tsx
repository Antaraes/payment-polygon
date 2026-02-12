"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";
import { usePublicClient } from "wagmi";
import { useState, useEffect } from "react";
import { formatUnits, parseAbiItem } from "viem";
import { polygonAmoy } from "wagmi/chains";

const AMOY_EXPLORER = "https://amoy.polygonscan.com";

function truncateAddress(addr: string): string {
  return `${addr.slice(0, 6)}\u2026${addr.slice(-4)}`;
}

type PaymentEvent = {
  txHash: string;
  payer: string;
  merchant: string;
  token: string;
  amount: bigint;
  reference: string;
  blockNumber: bigint;
};

export default function HistoryTab() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const publicClient = usePublicClient({ chainId: polygonAmoy.id });

  const [payments, setPayments] = useState<PaymentEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const contractAddress = process.env.NEXT_PUBLIC_PAYMENT_CONTRACT_ADDRESS || "";

  useEffect(() => {
    if (!isConnected || !address || !contractAddress || !publicClient) return;

    async function fetchEvents() {
      setLoading(true);
      setError("");
      try {
        const event = parseAbiItem(
          "event PaymentReceived(address indexed payer, address indexed merchant, address indexed token, uint256 amount, string reference)"
        );

        // Fetch events where user is payer
        const sentLogs = await publicClient!.getLogs({
          address: contractAddress as `0x${string}`,
          event,
          args: { payer: address },
          fromBlock: 0n,
          toBlock: "latest",
        });

        // Fetch events where user is merchant
        const receivedLogs = await publicClient!.getLogs({
          address: contractAddress as `0x${string}`,
          event,
          args: { merchant: address },
          fromBlock: 0n,
          toBlock: "latest",
        });

        const allLogs = [...sentLogs, ...receivedLogs];
        // Deduplicate by tx hash
        const seen = new Set<string>();
        const unique = allLogs.filter((log) => {
          if (seen.has(log.transactionHash!)) return false;
          seen.add(log.transactionHash!);
          return true;
        });

        // Sort by block number descending (newest first)
        unique.sort((a, b) => Number(b.blockNumber! - a.blockNumber!));

        setPayments(
          unique.map((log) => ({
            txHash: log.transactionHash!,
            payer: log.args.payer!,
            merchant: log.args.merchant!,
            token: log.args.token!,
            amount: log.args.amount!,
            reference: log.args.reference!,
            blockNumber: log.blockNumber!,
          }))
        );
      } catch (e: any) {
        setError(e.message || "Failed to fetch payment history");
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, [isConnected, address, contractAddress, publicClient]);

  if (!isConnected) {
    return (
      <div className="space-y-6">
        <div className="card flex items-center justify-between">
          <span className="text-sm text-gray-500">Connect wallet to view history</span>
          <div className="flex items-center gap-2">
            {connectors.map((connector) => (
              <button
                key={connector.uid}
                onClick={() => connect({ connector })}
                className="btn-primary text-xs"
              >
                {connector.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Wallet Bar */}
      <div className="card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="text-sm text-gray-700">
            History for{" "}
            <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-900">
              {truncateAddress(address!)}
            </code>
          </span>
        </div>
        <button onClick={() => disconnect()} className="btn-secondary text-xs">
          Disconnect
        </button>
      </div>

      {/* Content */}
      <div className="card">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Payment History</h2>

        {loading && (
          <div className="flex h-40 items-center justify-center">
            <div className="text-sm text-gray-400">Loading transactions...</div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && payments.length === 0 && (
          <div className="flex h-40 items-center justify-center rounded-lg border-2 border-dashed border-gray-200">
            <p className="text-sm text-gray-400">No payments found for this address</p>
          </div>
        )}

        {!loading && payments.length > 0 && (
          <div className="space-y-3">
            {payments.map((p) => {
              const isSent = p.payer.toLowerCase() === address!.toLowerCase();
              return (
                <a
                  key={p.txHash}
                  href={`${AMOY_EXPLORER}/tx/${p.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-lg border border-gray-100 p-4 transition-colors hover:border-gray-200 hover:bg-gray-50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                          isSent
                            ? "bg-red-50 text-red-600"
                            : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        {isSent ? "\u2191" : "\u2193"}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {isSent ? "Sent" : "Received"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {isSent ? `To ${truncateAddress(p.merchant)}` : `From ${truncateAddress(p.payer)}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-semibold ${
                          isSent ? "text-red-600" : "text-emerald-600"
                        }`}
                      >
                        {isSent ? "-" : "+"}{formatUnits(p.amount, 6)} USDC
                      </p>
                      {p.reference && (
                        <p className="text-xs text-gray-400">{p.reference}</p>
                      )}
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
