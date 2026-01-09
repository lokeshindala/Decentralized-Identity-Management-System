// test/DIDRegistry.cjs
const { expect } = require("chai");
const hre = require("hardhat");

describe("SimpleDIDRegistry", function () {
  let registry, deployer, user1, user2;

  beforeEach(async function () {
    [deployer, user1, user2] = await hre.ethers.getSigners();
    const Factory = await hre.ethers.getContractFactory("SimpleDIDRegistry");
    registry = await Factory.deploy();
    await registry.deployed();
  });

  it("registers a DID and resolves it", async function () {
    const did = "did:example:test1";
    const meta = "data1";
    await registry.connect(user1).registerDID(did, meta);

    const [metadata, owner, valid] = await registry.resolveDID(did);
    expect(metadata).to.equal(meta);
    expect(owner).to.equal(user1.address);
    expect(valid).to.equal(true);
  });

  it("updates metadata only by owner", async function () {
    const did = "did:example:test2";
    await registry.connect(user1).registerDID(did, "meta-old");

    await registry.connect(user1).updateDID(did, "meta-new");
    expect(await registry.getMetadata(did)).to.equal("meta-new");

    await expect(registry.connect(user2).updateDID(did, "x")).to.be.revertedWith("Only owner can call");
  });

  it("revokes DID and validates isValid false", async function () {
    const did = "did:example:test3";
    await registry.connect(user1).registerDID(did, "meta");
    expect(await registry.isValid(did)).to.equal(true);

    await registry.connect(user1).revokeDID(did);
    expect(await registry.isValid(did)).to.equal(false);

    const [, , valid] = await registry.resolveDID(did);
    expect(valid).to.equal(false);
  });

  it("prevents non-owner revoke", async function () {
    const did = "did:example:test4";
    await registry.connect(user1).registerDID(did, "meta");
    await expect(registry.connect(user2).revokeDID(did)).to.be.revertedWith("Only owner can call");
  });
});
