const hre = require("hardhat");

async function main() {
  const CarbonCreditNFT = await hre.ethers.getContractFactory("CarbonCreditNFT");
  const carbonNFT = await CarbonCreditNFT.deploy();
  
  await carbonNFT.waitForDeployment();
  const address = await carbonNFT.getAddress();
  
  console.log("CarbonCreditNFT deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});