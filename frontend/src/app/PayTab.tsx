"use client";

import { useAccount, useConnect, useDisconnect, useWriteContract, useReadContract, useSwitchChain } from "wagmi";
import { parseUnits, formatUnits } from "viem";
import { polygonAmoy } from "wagmi/chains";
import { MERCHANT_PAYMENTS_ABI, ERC20_ABI } from "../lib/abi";
import type { QrPayload } from "../lib/qr";

const DEFAULT_USDC_AMOY = "0x41E94Eb019C0762f9Bfcf9Fb1E58725BfB0e7582";
const AMOY_EXPLORER = "https://amoy.polygonscan.com";

function truncateAddress(addr: string): string {
  return `${addr.slice(0, 6)}\u2026${addr.slice(-4)}`;
}

function Spinner() {
  return (
    <svg className="mr-2 h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

export default function PayTab({ params }: { params: QrPayload | null }) {
  const { address, isConnected, chainId } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { writeContract, isPending, data: txHash } = useWriteContract();
  const { switchChain } = useSwitchChain();

  const contractAddress = process.env.NEXT_PUBLIC_PAYMENT_CONTRACT_ADDRESS || "";

  const merchant = params?.merchant || "";
  const token = params?.token || DEFAULT_USDC_AMOY;
  const amount = params?.amount || "";
  const reference = params?.reference || "";

  const isWrongNetwork = isConnected && chainId !== polygonAmoy.id;

  // Read USDC balance
  const { data: rawBalance } = useReadContract({
    address: token as `0x${string}`,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: isConnected && !!address && !isWrongNetwork },
  });

  const balance = rawBalance !== undefined ? formatUnits(rawBalance, 6) : null;
  const parsedAmount = amount ? parseFloat(amount) : 0;
  const parsedBalance = balance ? parseFloat(balance) : 0;
  const insufficientBalance = balance !== null && parsedAmount > parsedBalance;

  const approveIfNeeded = async () => {
    if (!contractAddress || !amount) return;
    writeContract({
      chain: polygonAmoy,
      account: address,
      address: token as `0x${string}`,
      abi: ERC20_ABI,
      functionName: "approve",
      args: [contractAddress as `0x${string}`, parseUnits(amount, 6)],
    });
  };

  const sendPayment = async () => {
    if (!contractAddress || !amount) return;
    writeContract({
      chain: polygonAmoy,
      account: address,
      address: contractAddress as `0x${string}`,
      abi: MERCHANT_PAYMENTS_ABI,
      functionName: "pay",
      args: [merchant as `0x${string}`, token as `0x${string}`, parseUnits(amount, 6), reference],
    });
  };

  // No payment params — empty state
  if (!params) {
    return (
      <div className="card flex h-60 flex-col items-center justify-center text-center">
        <div className="mb-3 text-4xl">📱</div>
        <h2 className="text-lg font-semibold text-gray-900">Ready to Pay</h2>
        <p className="mt-1 max-w-xs text-sm text-gray-500">
          Scan a merchant&apos;s QR code to make a payment, or ask them for a payment link.
        </p>
      </div>
    );
  }

  // ==========================================
  // Payment confirmed — full success screen
  // ==========================================
  if (txHash) {
    return (
      <div className="space-y-6">
        <div className="card flex flex-col items-center text-center py-10">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <svg className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900">Payment Submitted</h2>
          <p className="mt-1 text-sm text-gray-500">
            {amount} USDC sent to {truncateAddress(merchant)}
          </p>
          {reference && (
            <p className="mt-0.5 text-xs text-gray-400">Ref: {reference}</p>
          )}

          <div className="mt-6 w-full rounded-lg bg-gray-50 p-4">
            <p className="mb-1 text-xs font-medium text-gray-500">Transaction Hash</p>
            <code className="block break-all font-mono text-xs text-gray-700">{txHash}</code>
          </div>

          <a
            href={`${AMOY_EXPLORER}/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary mt-4"
          >
            View on Polygonscan
            <svg className="ml-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Wallet Connection */}
      <div className="card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className={`inline-block h-2.5 w-2.5 rounded-full ${
              isConnected ? (isWrongNetwork ? "bg-amber-400" : "bg-emerald-400") : "bg-gray-300"
            }`}
          />
          {isConnected ? (
            <span className="text-sm text-gray-700">
              Paying from{" "}
              <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-900">
                {truncateAddress(address!)}
              </code>
            </span>
          ) : (
            <span className="text-sm text-gray-500">Connect wallet to pay</span>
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

      {/* Wrong Network Warning */}
      {isWrongNetwork && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-800">Wrong Network</p>
              <p className="mt-0.5 text-xs text-red-600">
                Please switch to Polygon Amoy (chain ID {polygonAmoy.id})
              </p>
            </div>
            <button
              onClick={() => switchChain({ chainId: polygonAmoy.id })}
              className="btn-primary text-xs"
            >
              Switch Network
            </button>
          </div>
        </div>
      )}

      {/* Payment Summary */}
      <div className="card space-y-5">
        <h2 className="text-lg font-semibold text-gray-900">Payment Summary</h2>

        <div className="rounded-lg bg-gray-50 p-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Pay to</span>
            <code className="font-mono text-xs text-gray-900">{truncateAddress(merchant)}</code>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Amount</span>
            <span className="font-semibold text-gray-900">{amount} USDC</span>
          </div>
          {reference && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Reference</span>
              <span className="text-gray-700">{reference}</span>
            </div>
          )}

          {/* USDC Balance */}
          {isConnected && !isWrongNetwork && (
            <div className="flex justify-between text-sm border-t border-gray-200 pt-3">
              <span className="text-gray-500">Your USDC Balance</span>
              <span className={`font-semibold ${insufficientBalance ? "text-red-600" : "text-gray-900"}`}>
                {balance !== null ? `${parseFloat(balance).toFixed(2)} USDC` : "Loading..."}
              </span>
            </div>
          )}

          {insufficientBalance && (
            <p className="text-xs text-red-600">
              Insufficient balance. You need {amount} USDC but only have {parseFloat(balance!).toFixed(2)}.
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 border-t border-gray-100 pt-5">
          <button
            onClick={approveIfNeeded}
            disabled={!isConnected || isPending || isWrongNetwork || insufficientBalance}
            className="btn-secondary flex-1"
          >
            {isPending ? <><Spinner />Approving...</> : "1. Approve USDC"}
          </button>
          <button
            onClick={sendPayment}
            disabled={!isConnected || isPending || !contractAddress || isWrongNetwork || insufficientBalance}
            className="btn-primary flex-1"
          >
            {isPending ? <><Spinner />Sending...</> : "2. Pay"}
          </button>
        </div>
      </div>
    </div>
  );
}
