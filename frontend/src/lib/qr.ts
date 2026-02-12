export type QrPayload = {
  merchant: string;
  token: string;
  amount: string;
  reference: string;
};

/** Build a payment URL that encodes all params for QR scanning */
export function buildPaymentUrl(baseUrl: string, payload: QrPayload): string {
  const params = new URLSearchParams({
    merchant: payload.merchant,
    token: payload.token,
    amount: payload.amount,
    ref: payload.reference,
  });
  return `${baseUrl}?${params.toString()}`;
}

/** Parse payment params from URL search params */
export function parsePaymentParams(searchParams: URLSearchParams): QrPayload | null {
  const merchant = searchParams.get("merchant");
  const token = searchParams.get("token");
  const amount = searchParams.get("amount");
  const reference = searchParams.get("ref");

  if (!merchant || !amount) return null;

  return {
    merchant,
    token: token || "",
    amount,
    reference: reference || "",
  };
}
