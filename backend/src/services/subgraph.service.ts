import { Injectable } from "@nestjs/common";

export type SubgraphPayment = {
  id: string;
  payer: { id: string };
  merchant: { id: string };
  token: string;
  amount: string;
  reference: string;
  txHash: string;
  blockNumber: string;
  timestamp: string;
};

export type SubgraphMerchant = {
  id: string;
  totalReceived: string;
  paymentCount: string;
  payments: SubgraphPayment[];
};

export type SubgraphPayer = {
  id: string;
  totalSent: string;
  paymentCount: string;
  payments: SubgraphPayment[];
};

@Injectable()
export class SubgraphService {
  private readonly url: string;

  constructor() {
    this.url = process.env.SUBGRAPH_URL || "";
    if (!this.url) {
      console.warn("SUBGRAPH_URL is not set — subgraph queries will fail");
    }
  }

  private async query<T>(gql: string, variables?: Record<string, any>): Promise<T> {
    const res = await fetch(this.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: gql, variables }),
    });

    if (!res.ok) {
      throw new Error(`Subgraph query failed: ${res.status} ${res.statusText}`);
    }

    const json = await res.json();
    if (json.errors) {
      throw new Error(json.errors[0].message);
    }
    return json.data;
  }

  /** Get paginated payments for an address (as payer or merchant) */
  async getPayments(address: string, first = 50, skip = 0): Promise<SubgraphPayment[]> {
    const addr = address.toLowerCase();
    const data = await this.query<{ sent: SubgraphPayment[]; received: SubgraphPayment[] }>(`
      query ($addr: String!, $first: Int!, $skip: Int!) {
        sent: payments(
          where: { payer: $addr }
          orderBy: timestamp
          orderDirection: desc
          first: $first
          skip: $skip
        ) {
          id
          payer { id }
          merchant { id }
          token
          amount
          reference
          txHash
          blockNumber
          timestamp
        }
        received: payments(
          where: { merchant: $addr }
          orderBy: timestamp
          orderDirection: desc
          first: $first
          skip: $skip
        ) {
          id
          payer { id }
          merchant { id }
          token
          amount
          reference
          txHash
          blockNumber
          timestamp
        }
      }
    `, { addr, first, skip });

    // Merge and deduplicate
    const seen = new Set<string>();
    const all = [...data.sent, ...data.received].filter((p) => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });

    // Sort by timestamp descending
    all.sort((a, b) => Number(b.timestamp) - Number(a.timestamp));
    return all;
  }

  /** Get merchant stats + recent payments */
  async getMerchant(address: string): Promise<SubgraphMerchant | null> {
    const data = await this.query<{ merchant: SubgraphMerchant | null }>(`
      query ($id: ID!) {
        merchant(id: $id) {
          id
          totalReceived
          paymentCount
          payments(orderBy: timestamp, orderDirection: desc, first: 50) {
            id
            payer { id }
            merchant { id }
            token
            amount
            reference
            txHash
            blockNumber
            timestamp
          }
        }
      }
    `, { id: address.toLowerCase() });

    return data.merchant;
  }

  /** Check if a specific payment exists by reference for a merchant */
  async findPaymentByReference(merchantAddress: string, reference: string): Promise<SubgraphPayment | null> {
    const data = await this.query<{ payments: SubgraphPayment[] }>(`
      query ($merchant: String!, $ref: String!) {
        payments(
          where: { merchant: $merchant, reference: $ref }
          first: 1
        ) {
          id
          payer { id }
          merchant { id }
          token
          amount
          reference
          txHash
          blockNumber
          timestamp
        }
      }
    `, { merchant: merchantAddress.toLowerCase(), ref: reference });

    return data.payments[0] || null;
  }
}
