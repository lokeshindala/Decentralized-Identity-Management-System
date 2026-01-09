require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// Debugging: Check if keys are loaded
console.log("DEBUG: Private Key loaded?", process.env.PRIVATE_KEY ? "YES" : "NO");
if (!process.env.PRIVATE_KEY) console.error("⚠️  ERROR: PRIVATE_KEY is missing in .env file!");

module.exports = {
  solidity: "0.8.20",
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
    },
    amoy: {
      url: process.env.AMOY_RPC_URL || "https://rpc-amoy.polygon.technology/",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 80002, 
    },
  },
};