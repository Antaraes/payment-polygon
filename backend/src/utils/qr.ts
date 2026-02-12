export function buildQrPayload(input: {
  merchant: string;
  token: string;
  amount: string;
  reference: string;
}) {
  return JSON.stringify({
    v: 1,
    merchant: input.merchant,
    token: input.token,
    amount: input.amount,
    reference: input.reference
  });
}
