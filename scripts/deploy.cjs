// scripts/deploy.cjs
const hre = require("hardhat");

async function main() {
  const SimpleDIDRegistry = await hre.ethers.getContractFactory("SimpleDIDRegistry");
  const registry = await SimpleDIDRegistry.deploy();

  await registry.deployed();
  console.log("✅ SimpleDIDRegistry deployed to:", registry.address);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});