import { Injectable, NotFoundException } from "@nestjs/common";
import { DatabaseService } from "../db/database.service";

export type Merchant = {
  id: string;
  name: string;
  address: string;
  created_at: string;
};

@Injectable()
export class MerchantsService {
  constructor(private readonly db: DatabaseService) {}

  async create(name: string, address: string): Promise<Merchant> {
    const result = await this.db.query<Merchant>(
      "INSERT INTO merchants (name, address) VALUES ($1, $2) RETURNING *",
      [name, address]
    );
    return result.rows[0];
  }

  async getById(id: string): Promise<Merchant> {
    const result = await this.db.query<Merchant>("SELECT * FROM merchants WHERE id = $1", [id]);
    const merchant = result.rows[0];
    if (!merchant) {
      throw new NotFoundException("Merchant not found");
    }
    return merchant;
  }
}
