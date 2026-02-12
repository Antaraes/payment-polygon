"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
import { parsePaymentParams } from "../lib/qr";
import MerchantTab from "./MerchantTab";
import PayTab from "./PayTab";
import HistoryTab from "./HistoryTab";

type Tab = "merchant" | "pay" | "history";

function HomeContent() {
  const searchParams = useSearchParams();
  const paymentParams = useMemo(() => parsePaymentParams(searchParams), [searchParams]);

  const [activeTab, setActiveTab] = useState<Tab>(paymentParams ? "pay" : "merchant");

  useEffect(() => {
    if (paymentParams) setActiveTab("pay");
  }, [paymentParams]);

  return (
    <>
      {/* Tab Switcher */}
      <div className="mb-6 flex gap-1 rounded-lg bg-gray-100 p-1">
        <button
          onClick={() => setActiveTab("merchant")}
          className={`tab flex-1 ${activeTab === "merchant" ? "tab-active" : ""}`}
        >
          Create Payment
        </button>
        <button
          onClick={() => setActiveTab("pay")}
          className={`tab flex-1 ${activeTab === "pay" ? "tab-active" : ""}`}
        >
          Pay
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`tab flex-1 ${activeTab === "history" ? "tab-active" : ""}`}
        >
          History
        </button>
      </div>

      {activeTab === "merchant" && <MerchantTab />}
      {activeTab === "pay" && <PayTab params={paymentParams} />}
      {activeTab === "history" && <HistoryTab />}
    </>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="mb-3 inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600">
          Polygon Amoy Testnet
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Payment Polygon
        </h1>
        <p className="mt-2 text-base text-gray-500">
          Local merchant QR payments for stablecoin settlement.
        </p>
      </div>

      <Suspense fallback={<div className="text-center text-sm text-gray-400">Loading...</div>}>
        <HomeContent />
      </Suspense>
    </main>
  );
}
