import { Controller, Get, Param, Query } from "@nestjs/common";
import { SubgraphService } from "../services/subgraph.service";

@Controller("payments")
export class PaymentsController {
  constructor(private readonly subgraph: SubgraphService) {}

  /** GET /payments/:address — payment history for an address */
  @Get(":address")
  async getByAddress(
    @Param("address") address: string,
    @Query("first") first?: string,
    @Query("skip") skip?: string,
  ) {
    const payments = await this.subgraph.getPayments(
      address,
      first ? parseInt(first, 10) : 50,
      skip ? parseInt(skip, 10) : 0,
    );
    return { payments };
  }

  /** GET /payments/:address/stats — merchant aggregate stats */
  @Get(":address/stats")
  async getMerchantStats(@Param("address") address: string) {
    const merchant = await this.subgraph.getMerchant(address);
    if (!merchant) {
      return { totalReceived: "0", paymentCount: "0", payments: [] };
    }
    return merchant;
  }
}
