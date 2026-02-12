import { Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "../db/database.service";

export type Invoice = {
  id: string;
  merchant_id: string;
  token: string;
  amount: string;
  reference: string;
  status: string;
  created_at: string;
};

@Injectable()
export class InvoicesService {
  constructor(private readonly db: DatabaseService) {}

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
}
