"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { buildPaymentUrl } from "../lib/qr";

const DEFAULT_USDC_AMOY = "0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582";

function truncateAddress(addr: string): string {
  return `${addr.slice(0, 6)}\u2026${addr.slice(-4)}`;
}

export default function MerchantTab() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [token, setToken] = useState(DEFAULT_USDC_AMOY);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const paymentUrl = useMemo(() => {
    if (!address || !amount || !origin) return "";
    return buildPaymentUrl(origin, { merchant: address, token, amount, reference });
  }, [address, token, amount, reference, origin]);

  useEffect(() => {
    if (!paymentUrl) {
      setQrDataUrl(null);
      return;
    }
    QRCode.toDataURL(paymentUrl, { width: 280, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(null));
  }, [paymentUrl]);

  const copyLink = () => {
    navigator.clipboard.writeText(paymentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Wallet Connection */}
      <div className="card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              isConnected ? "bg-emerald-400" : "bg-gray-300"
            }`}
          />
          {isConnected ? (
            <span className="text-sm text-gray-700">
              Your merchant address:{" "}
              <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-900">
                {truncateAddress(address!)}
              </code>
            </span>
          ) : (
            <span className="text-sm text-gray-500">Connect your wallet to get started</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isConnected ? (
            <button onClick={() => disconnect()} className="btn-secondary text-xs">
              Disconnect
            </button>
          ) : (
            connectors.map((connector) => (
              <button
                key={connector.uid}
                onClick={() => connect({ connector })}
                className="btn-primary text-xs"
              >
                {connector.name}
              </button>
            ))
          )}
        </div>
      </div>

      {!isConnected && (
        <div className="card flex h-40 items-center justify-center">
          <p className="text-sm text-gray-400">Connect your wallet to create a payment request</p>
        </div>
      )}

      {isConnected && (
        <>
          {/* Payment Details */}
          <div className="card space-y-5">
            <h2 className="text-lg font-semibold text-gray-900">Create Payment Request</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="m-amount" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Amount (USDC)
                </label>
                <input
                  id="m-amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="5.00"
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="m-reference" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Reference
                </label>
                <input
                  id="m-reference"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="invoice-001"
                  className="input"
                />
              </div>
            </div>

            <details>
              <summary className="cursor-pointer text-xs font-medium text-gray-500 hover:text-gray-700">
                Advanced: Change token
              </summary>
              <div className="mt-2">
                <input
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="input font-mono text-xs"
                />
              </div>
            </details>
          </div>

          {/* QR Code */}
          <div className="card">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Payment QR Code</h2>

            {qrDataUrl ? (
              <div className="flex flex-col items-center">
                <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                  <img src={qrDataUrl} alt="Payment QR" className="h-64 w-64" />
                </div>
                <p className="mt-3 text-sm text-gray-500">
                  Show this QR code to your customer
                </p>

                <button onClick={copyLink} className="btn-secondary mt-3 text-xs">
                  {copied ? "Copied!" : "Copy payment link"}
                </button>

                <details className="mt-4 w-full">
                  <summary className="cursor-pointer text-xs font-medium text-gray-500 hover:text-gray-700">
                    View payment link
                  </summary>
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-50 p-3 font-mono text-xs text-gray-600 break-all whitespace-pre-wrap">
                    {paymentUrl}
                  </pre>
                </details>
              </div>
            ) : (
              <div className="flex h-40 items-center justify-center rounded-lg border-2 border-dashed border-gray-200">
                <p className="text-sm text-gray-400">
                  Enter an amount to generate a QR code
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
