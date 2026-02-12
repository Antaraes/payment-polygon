import { ethers } from "hardhat";

async function main() {
  const MerchantPayments = await ethers.getContractFactory("MerchantPayments");
  const contract = await MerchantPayments.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("MerchantPayments deployed to:", address);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
