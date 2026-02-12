import { expect } from "chai";
import { ethers } from "hardhat";

describe("MerchantPayments", function () {
  it("emits PaymentReceived for native payments", async function () {
    const [payer, merchant] = await ethers.getSigners();
    const MerchantPayments = await ethers.getContractFactory("MerchantPayments");
    const contract = await MerchantPayments.deploy();
    await contract.waitForDeployment();

    const amount = ethers.parseEther("0.01");
    await expect(
      contract.connect(payer).pay(merchant.address, ethers.ZeroAddress, amount, "invoice-1", { value: amount })
    )
      .to.emit(contract, "PaymentReceived")
      .withArgs(payer.address, merchant.address, ethers.ZeroAddress, amount, "invoice-1");
  });
});
