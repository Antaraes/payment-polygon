import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CreateMerchantDto } from "./dto/create-merchant.dto";
import { MerchantsService } from "../services/merchants.service";

@Controller("merchants")
export class MerchantsController {
  constructor(private readonly merchants: MerchantsService) {}

  @Post()
  create(@Body() dto: CreateMerchantDto) {
    return this.merchants.create(dto.name, dto.address);
  }

  @Get(":id")
  get(@Param("id") id: string) {
    return this.merchants.getById(id);
  }
}
