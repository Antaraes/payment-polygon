import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CreateInvoiceDto } from "./dto/create-invoice.dto";
import { InvoicesService } from "../services/invoices.service";
import { MerchantsService } from "../services/merchants.service";
import { buildQrPayload } from "../utils/qr";

@Controller("invoices")
export class InvoicesController {
  constructor(
    private readonly invoices: InvoicesService,
    private readonly merchants: MerchantsService
  ) {}

  @Post()
  async create(@Body() dto: CreateInvoiceDto) {
    const merchant = await this.merchants.getById(dto.merchantId);
    const invoice = await this.invoices.create(dto.merchantId, dto.token, dto.amount, dto.reference);
    const qrPayload = buildQrPayload({
      merchant: merchant.address,
      token: invoice.token,
      amount: invoice.amount.toString(),
      reference: invoice.reference
    });

    return {
      invoice,
      merchant,
      qrPayload
    };
  }

  @Get(":id")
  async get(@Param("id") id: string) {
    const invoice = await this.invoices.getById(id);
    const merchant = await this.merchants.getById(invoice.merchant_id);
    const qrPayload = buildQrPayload({
      merchant: merchant.address,
      token: invoice.token,
      amount: invoice.amount.toString(),
      reference: invoice.reference
    });

    return {
      invoice,
      merchant,
      qrPayload
    };
  }

  /** Check on-chain payment status via subgraph */
  @Get(":id/status")
  async checkStatus(@Param("id") id: string) {
    const invoice = await this.invoices.checkPaymentStatus(id);
    return { status: invoice.status, txHash: invoice.tx_hash };
  }
}
