import { Module } from "@nestjs/common";
import { HealthController } from "../routes/health.controller";
import { MerchantsController } from "../routes/merchants.controller";
import { InvoicesController } from "../routes/invoices.controller";
import { DatabaseService } from "../db/database.service";
import { MerchantsService } from "../services/merchants.service";
import { InvoicesService } from "../services/invoices.service";

@Module({
  controllers: [HealthController, MerchantsController, InvoicesController],
  providers: [DatabaseService, MerchantsService, InvoicesService]
})
export class AppModule {}
