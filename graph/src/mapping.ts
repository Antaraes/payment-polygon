import { BigInt } from "@graphprotocol/graph-ts";
import { PaymentReceived } from "../generated/MerchantPayments/MerchantPayments";
import { Payment, Merchant, Payer } from "../generated/schema";

export function handlePaymentReceived(event: PaymentReceived): void {
  let id = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  let payment = new Payment(id);

  // Load or create Merchant entity
  let merchantId = event.params.merchant.toHex();
  let merchant = Merchant.load(merchantId);
  if (merchant == null) {
    merchant = new Merchant(merchantId);
    merchant.totalReceived = BigInt.zero();
    merchant.paymentCount = BigInt.zero();
  }
  merchant.totalReceived = merchant.totalReceived.plus(event.params.amount);
  merchant.paymentCount = merchant.paymentCount.plus(BigInt.fromI32(1));
  merchant.save();

  // Load or create Payer entity
  let payerId = event.params.payer.toHex();
  let payer = Payer.load(payerId);
  if (payer == null) {
    payer = new Payer(payerId);
    payer.totalSent = BigInt.zero();
    payer.paymentCount = BigInt.zero();
  }
  payer.totalSent = payer.totalSent.plus(event.params.amount);
  payer.paymentCount = payer.paymentCount.plus(BigInt.fromI32(1));
  payer.save();

  // Save Payment entity
  payment.payer = payerId;
  payment.merchant = merchantId;
  payment.token = event.params.token;
  payment.amount = event.params.amount;
  payment.reference = event.params.paymentRef;
  payment.txHash = event.transaction.hash;
  payment.blockNumber = event.block.number;
  payment.timestamp = event.block.timestamp;
  payment.save();
}
