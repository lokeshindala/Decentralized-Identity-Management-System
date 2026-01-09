// scripts/interact.cjs
const hre = require("hardhat");

async function main() {
  // Use first signer (local hardhat account)
  const [deployer, user1, user2] = await hre.ethers.getSigners();
  console.log("Using deployer:", deployer.address);

  // 👇 REPLACE THIS with the address printed by deploy.cjs after running on Amoy
  const deployedAddress = " 0x5FbDB2315678afecb367f032d93F642f64180aa3";
  let registry;

  // Logic to deploy fresh on localhost or attach to existing on testnet
  if (deployedAddress && deployedAddress.trim() !== "0x5FbDB2315678afecb367f032d93F642f64180aa3") {
    const Factory = await hre.ethers.getContractFactory("SimpleDIDRegistry");
    registry = Factory.attach(deployedAddress.trim());
    console.log("Attached to existing registry at", deployedAddress);
  } else {
    // Deploy fresh (useful for local quick runs)
    const Factory = await hre.ethers.getContractFactory("SimpleDIDRegistry");
    registry = await Factory.connect(deployer).deploy();
    await registry.deployed();
    console.log("Deployed fresh registry at", registry.address);
  }

  // --- Interaction Logic (Simulates DIMS flow) ---

  // 1) Register DID for user1 (Alice)
  const did1 = "did:example:alice";
  const meta1 = '{"publicKey":"0x123","serviceEndpoint":"ipfs://Qm"}';
  console.log("\nRegistering DID for user1:", did1);
  let tx = await registry.connect(user1).registerDID(did1, meta1);
  await tx.wait();
  console.log("Registered.");

  // 2) Resolve DID
  console.log("\nResolving DID:", did1);
  let [metadata, owner, valid] = await registry.resolveDID(did1);
  console.log("metadata:", metadata);
  console.log("owner:", owner);
  console.log("valid:", valid);

  // 3) Update metadata by owner
  const newMeta = '{"publicKey":"0x456","serviceEndpoint":"arweave://tx"}';
  console.log("\nUpdating DID metadata by owner...");
  tx = await registry.connect(user1).updateDID(did1, newMeta);
  await tx.wait();
  const updated = await registry.getMetadata(did1);
  console.log("Updated metadata:", updated);

  // 4) Attempt update by non-owner (user2) — should revert
  try {
    console.log("\nAttempting update by non-owner (user2) — should fail...");
    tx = await registry.connect(user2).updateDID(did1, '{"bad":"data"}');
    await tx.wait();
    console.log("Unexpected: non-owner update succeeded");
  } catch (err) {
    console.log("Expected failure for non-owner update:", err.message.split("\n")[0]);
  }

  // 5) Revoke DID by owner
  console.log("\nRevoking DID by owner...");
  tx = await registry.connect(user1).revokeDID(did1);
  await tx.wait();
  console.log("Revoked.");

  // 6) Verify validity after revoke
  console.log("\nChecking validity after revoke...");
  const isValid = await registry.isValid(did1);
  console.log("isValid:", isValid);

  const resolvedAfter = await registry.resolveDID(did1);
  console.log("resolveDID after revoke => metadata, owner, valid:", resolvedAfter);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});