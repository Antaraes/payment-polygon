import { IsNotEmpty, IsString, Matches } from "class-validator";

export class CreateMerchantDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @Matches(/^0x[a-fA-F0-9]{40}$/)
  address!: string;
}
