const hre = require("hardhat");

async function main() {
  const net = hre.network.name;
  const [deployer] = await hre.ethers.getSigners();

  if (!deployer) {
    throw new Error(
      "No deployer account found. Set PRIVATE_KEY in contracts/.env"
    );
  }

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Network:  ${net}`);
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Balance:  ${hre.ethers.formatEther(balance)} MON\n`);

  const Lasso = await hre.ethers.getContractFactory("Lasso");
  const lasso = await Lasso.deploy();
  await lasso.waitForDeployment();

  const address = await lasso.getAddress();
  console.log("✅ Lasso deployed to:", address);
  console.log("\nNext steps:");
  console.log(`  1. Add to web/.env.local:  NEXT_PUBLIC_LASSO_ADDRESS=${address}`);
  console.log(
    `  2. Set the chain:          NEXT_PUBLIC_CHAIN=${
      net === "monadMainnet" ? "mainnet" : "testnet"
    }`
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
