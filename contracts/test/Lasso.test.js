const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

const ZERO = "0x0000000000000000000000000000000000000000";
const WINDOW = 3600; // 1 hour

describe("Lasso", function () {
  let lasso, token, sender, recipient, stranger;

  beforeEach(async function () {
    [sender, recipient, stranger] = await ethers.getSigners();

    const Lasso = await ethers.getContractFactory("Lasso");
    lasso = await Lasso.deploy();
    await lasso.waitForDeployment();

    const Mock = await ethers.getContractFactory("MockERC20");
    token = await Mock.deploy("Test Token", "TST", ethers.parseEther("1000000"));
    await token.waitForDeployment();
  });

  async function createNative(amount = ethers.parseEther("1"), delay = WINDOW) {
    const tx = await lasso
      .connect(sender)
      .createTransfer(recipient.address, ZERO, amount, delay, "gm", {
        value: amount,
      });
    await tx.wait();
    return 0n; // first id
  }

  describe("createTransfer (native)", function () {
    it("escrows funds and records a pending transfer", async function () {
      const amount = ethers.parseEther("1");
      const id = await createNative(amount);

      const t = await lasso.getTransfer(id);
      expect(t.sender).to.equal(sender.address);
      expect(t.recipient).to.equal(recipient.address);
      expect(t.amount).to.equal(amount);
      expect(t.status).to.equal(1); // Pending
      expect(await ethers.provider.getBalance(await lasso.getAddress())).to.equal(
        amount
      );
    });

    it("rejects a mismatched msg.value", async function () {
      await expect(
        lasso
          .connect(sender)
          .createTransfer(recipient.address, ZERO, ethers.parseEther("1"), WINDOW, "", {
            value: ethers.parseEther("0.5"),
          })
      ).to.be.revertedWithCustomError(lasso, "NativeAmountMismatch");
    });

    it("rejects sending to yourself", async function () {
      await expect(
        lasso
          .connect(sender)
          .createTransfer(sender.address, ZERO, ethers.parseEther("1"), WINDOW, "", {
            value: ethers.parseEther("1"),
          })
      ).to.be.revertedWithCustomError(lasso, "InvalidRecipient");
    });
  });

  describe("cancel", function () {
    it("lets the sender reclaim funds during the window", async function () {
      const amount = ethers.parseEther("1");
      const id = await createNative(amount);

      const before = await ethers.provider.getBalance(sender.address);
      const tx = await lasso.connect(sender).cancel(id);
      const rcpt = await tx.wait();
      const gas = rcpt.gasUsed * rcpt.gasPrice;
      const after = await ethers.provider.getBalance(sender.address);

      expect(after).to.equal(before + amount - gas);
      expect((await lasso.getTransfer(id)).status).to.equal(3); // Cancelled
    });

    it("blocks a non-sender from cancelling", async function () {
      const id = await createNative();
      await expect(
        lasso.connect(stranger).cancel(id)
      ).to.be.revertedWithCustomError(lasso, "NotSender");
    });

    it("blocks cancelling after the window closes", async function () {
      const id = await createNative(ethers.parseEther("1"), WINDOW);
      await time.increase(WINDOW + 1);
      await expect(
        lasso.connect(sender).cancel(id)
      ).to.be.revertedWithCustomError(lasso, "WindowClosed");
    });
  });

  describe("claim", function () {
    it("blocks claiming before the window closes", async function () {
      const id = await createNative();
      await expect(
        lasso.connect(recipient).claim(id)
      ).to.be.revertedWithCustomError(lasso, "StillLocked");
    });

    it("lets the recipient claim after the window", async function () {
      const amount = ethers.parseEther("1");
      const id = await createNative(amount);
      await time.increase(WINDOW + 1);

      const before = await ethers.provider.getBalance(recipient.address);
      const tx = await lasso.connect(recipient).claim(id);
      const rcpt = await tx.wait();
      const gas = rcpt.gasUsed * rcpt.gasPrice;
      const after = await ethers.provider.getBalance(recipient.address);

      expect(after).to.equal(before + amount - gas);
      expect((await lasso.getTransfer(id)).status).to.equal(2); // Claimed
    });

    it("blocks a non-recipient from claiming", async function () {
      const id = await createNative();
      await time.increase(WINDOW + 1);
      await expect(
        lasso.connect(stranger).claim(id)
      ).to.be.revertedWithCustomError(lasso, "NotRecipient");
    });

    it("cannot claim twice", async function () {
      const id = await createNative();
      await time.increase(WINDOW + 1);
      await lasso.connect(recipient).claim(id);
      await expect(
        lasso.connect(recipient).claim(id)
      ).to.be.revertedWithCustomError(lasso, "NotPending");
    });
  });

  describe("ERC-20 flow", function () {
    it("escrows, cancels, and claims ERC-20 tokens", async function () {
      const amount = ethers.parseEther("100");
      const tokenAddr = await token.getAddress();
      const lassoAddr = await lasso.getAddress();

      await token.connect(sender).approve(lassoAddr, amount);
      await lasso
        .connect(sender)
        .createTransfer(recipient.address, tokenAddr, amount, WINDOW, "invoice");

      expect(await token.balanceOf(lassoAddr)).to.equal(amount);

      await time.increase(WINDOW + 1);
      await lasso.connect(recipient).claim(0);
      expect(await token.balanceOf(recipient.address)).to.equal(amount);
    });

    it("rejects native value on an ERC-20 transfer", async function () {
      const tokenAddr = await token.getAddress();
      await token.connect(sender).approve(await lasso.getAddress(), ethers.parseEther("1"));
      await expect(
        lasso
          .connect(sender)
          .createTransfer(recipient.address, tokenAddr, ethers.parseEther("1"), WINDOW, "", {
            value: 1,
          })
      ).to.be.revertedWithCustomError(lasso, "NativeNotAccepted");
    });
  });

  describe("indexing", function () {
    it("tracks sent and received ids", async function () {
      await createNative();
      await createNative();
      expect(await lasso.sentCount(sender.address)).to.equal(2);
      expect(await lasso.receivedCount(recipient.address)).to.equal(2);
      const ids = await lasso.getReceivedIds(recipient.address);
      expect(ids.map((x) => Number(x))).to.deep.equal([0, 1]);
    });
  });
});
