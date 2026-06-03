const hre = require("hardhat");

async function main() {
  const DocumentStorage = await hre.ethers.getContractFactory("DocumentStorage");
  const documentStorage = await DocumentStorage.deploy();
  
  await documentStorage.waitForDeployment();
  const contractAddress = await documentStorage.getAddress();
  
  console.log("DocumentStorage deployed to:", contractAddress);
  console.log("\nCopy this address to your backend config!");
  console.log("Network: Ganache");
  console.log("Contract Address:", contractAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

