import { IsNotEmpty, IsString, Matches } from "class-validator";

export class CreateInvoiceDto {
  @IsString()
  @IsNotEmpty()
  merchantId!: string;

  @IsString()
  @Matches(/^0x[a-fA-F0-9]{40}$/)
  token!: string;

  @IsString()
  @IsNotEmpty()
  amount!: string; // smallest unit string

  @IsString()
  @IsNotEmpty()
  reference!: string;
}
