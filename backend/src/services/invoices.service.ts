import { Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "../db/database.service";
import { SubgraphService } from "./subgraph.service";
import { MerchantsService } from "./merchants.service";

export type Invoice = {
  id: string;
  merchant_id: string;
  token: string;
  amount: string;
  reference: string;
  status: string;
  tx_hash: string | null;
  created_at: string;
};

@Injectable()
export class InvoicesService {
  constructor(
    private readonly db: DatabaseService,
    private readonly subgraph: SubgraphService,
    private readonly merchants: MerchantsService,
  ) {}

  async create(merchantId: string, token: string, amount: string, reference: string): Promise<Invoice> {
    const result = await this.db.query<Invoice>(
      "INSERT INTO invoices (merchant_id, token, amount, reference) VALUES ($1, $2, $3::numeric, $4) RETURNING *",
      [merchantId, token, amount, reference]
    );
    return result.rows[0];
  }

  async getById(id: string): Promise<Invoice> {
    const result = await this.db.query<Invoice>("SELECT * FROM invoices WHERE id = $1", [id]);
    const invoice = result.rows[0];
    if (!invoice) {
      throw new NotFoundException("Invoice not found");
    }
    return invoice;
  }

  /** Check if an invoice has been paid on-chain via subgraph */
  async checkPaymentStatus(id: string): Promise<Invoice> {
    const invoice = await this.getById(id);
    if (invoice.status === "paid") return invoice;

    const merchant = await this.merchants.getById(invoice.merchant_id);
    const payment = await this.subgraph.findPaymentByReference(
      merchant.address,
      invoice.reference,
    );

    if (payment) {
      const result = await this.db.query<Invoice>(
        "UPDATE invoices SET status = 'paid', tx_hash = $1 WHERE id = $2 RETURNING *",
        [payment.txHash, id]
      );
      return result.rows[0];
    }

    return invoice;
  }
}
