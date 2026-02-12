import { PaymentReceived } from "../generated/MerchantPayments/MerchantPayments";
import { Payment } from "../generated/schema";

export function handlePaymentReceived(event: PaymentReceived): void {
  const id = event.transaction.hash.toHex() + "-" + event.logIndex.toString();
  const payment = new Payment(id);
  payment.payer = event.params.payer;
  payment.merchant = event.params.merchant;
  payment.token = event.params.token;
  payment.amount = event.params.amount;
  payment.reference = event.params.reference;
  payment.txHash = event.transaction.hash;
  payment.blockNumber = event.block.number;
  payment.timestamp = event.block.timestamp;
  payment.save();
}
