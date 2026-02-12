import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";
import { HardhatUserConfig } from "hardhat/config";

dotenv.config();

const ALCHEMY_API_KEY = process.env.ALCHEMY_API_KEY || "";
const INFURA_API_KEY = process.env.INFURA_API_KEY || "";
const PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY || "";

const amoyRpc = ALCHEMY_API_KEY
  ? `https://polygon-amoy.g.alchemy.com/v2/${ALCHEMY_API_KEY}`
  : INFURA_API_KEY
    ? `https://polygon-amoy.infura.io/v3/${INFURA_API_KEY}`
    : "";

const polygonRpc = ALCHEMY_API_KEY
  ? `https://polygon-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`
  : INFURA_API_KEY
    ? `https://polygon-mainnet.infura.io/v3/${INFURA_API_KEY}`
    : "";

const config: HardhatUserConfig = {
  solidity: "0.8.24",
  networks: {
    amoy: {
      url: amoyRpc,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    },
    polygon: {
      url: polygonRpc,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    }
  }
};

export default config;
