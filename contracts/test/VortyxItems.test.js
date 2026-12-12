const { expect } = require("chai");
const { ethers } = require("hardhat");

const BASE = "https://vortyxwebsite.github.io/vortyx/items/";

describe("VortyxItems", () => {
  let items, owner, alice, bob;

  beforeEach(async () => {
    [owner, alice, bob] = await ethers.getSigners();
    items = await ethers.deployContract("VortyxItems", [BASE, owner.address]);
  });

  it("starts with the Core Defense item set", async () => {
    for (const id of [1, 2, 3]) {
      const it = await items.items(id);
      expect(it.exists).to.equal(true);
      expect(it.open).to.equal(true);
      expect(it.soulbound).to.equal(true);
    }
    for (const id of [4, 5]) expect((await items.items(id)).soulbound).to.equal(false);
    expect(await items.name()).to.equal("Vortyx Items");
    expect(await items.symbol()).to.equal("VXI");
    expect(await items.owner()).to.equal(owner.address);
  });

  it("lets a player claim each item once", async () => {
    await expect(items.connect(alice).claim(1)).to.emit(items, "Claimed").withArgs(alice.address, 1);
    expect(await items.balanceOf(alice.address, 1)).to.equal(1n);
    expect(await items.claimed(1, alice.address)).to.equal(true);
    expect((await items.items(1)).minted).to.equal(1);
    await expect(items.connect(alice).claim(1)).to.be.revertedWithCustomError(items, "AlreadyClaimed");
    await items.connect(bob).claim(1);
    expect((await items.items(1)).minted).to.equal(2);
  });

  it("rejects unknown and closed items", async () => {
    await expect(items.connect(alice).claim(99)).to.be.revertedWithCustomError(items, "UnknownItem");
    await items.configureItem(4, false, false, 0);
    await expect(items.connect(alice).claim(4)).to.be.revertedWithCustomError(items, "ClaimClosed");
  });

  it("enforces a supply cap", async () => {
    await items.configureItem(6, true, false, 1);
    await items.connect(alice).claim(6);
    await expect(items.connect(bob).claim(6)).to.be.revertedWithCustomError(items, "SoldOut");
  });

  it("keeps badges soulbound but lets skins move", async () => {
    await items.connect(alice).claim(2);
    await items.connect(alice).claim(4);
    await expect(
      items.connect(alice).safeTransferFrom(alice.address, bob.address, 2, 1, "0x")
    ).to.be.revertedWithCustomError(items, "SoulboundItem");
    await items.connect(alice).safeTransferFrom(alice.address, bob.address, 4, 1, "0x");
    expect(await items.balanceOf(bob.address, 4)).to.equal(1n);
  });

  it("only lets the owner configure items and change the URI", async () => {
    await expect(items.connect(alice).configureItem(7, true, false, 0))
      .to.be.revertedWithCustomError(items, "OwnableUnauthorizedAccount");
    await expect(items.connect(alice).setURI("x/")).to.be.revertedWithCustomError(items, "OwnableUnauthorizedAccount");
    await items.setURI("https://example.org/meta/");
    expect(await items.uri(3)).to.equal("https://example.org/meta/3.json");
  });

  it("returns per-item metadata URLs", async () => {
    expect(await items.uri(4)).to.equal(BASE + "4.json");
  });
});
