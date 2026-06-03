const { ethers } = require("ethers");
const crypto = require("crypto");

/**
 * EduChain Smart Contract Simulation
 * Uses ethers.js with an in-memory wallet and contract state.
 * In a production environment, this would connect to an actual Ethereum/Polygon node.
 */

// Create a random in-memory wallet for demo purposes
const privateKey =
  process.env.CONTRACT_PRIVATE_KEY ||
  "0x" + crypto.randomBytes(32).toString("hex");

const provider = new ethers.JsonRpcProvider(
  process.env.ETH_RPC_URL || "http://localhost:8545"
);

let wallet;
try {
  wallet = new ethers.Wallet(privateKey, provider);
} catch (e) {
  // Fallback: create random wallet without provider for offline demo
  wallet = ethers.Wallet.createRandom();
}

// Simulated contract state stored in memory + MongoDB
const contractState = {
  name: "EduChainAcademicRecords",
  version: "1.0.0",
  owner: wallet.address,
  recordCount: 0,
  verificationFee: ethers.parseEther("0.001"), // Simulated fee
  records: new Map(), // certificateId -> { blockHash, timestamp, verifier }
};

/**
 * Simulate deploying a transaction to the blockchain
 */
async function simulateTransaction(data) {
  const txHash = "0x" + crypto.randomBytes(32).toString("hex");
  const blockNumber = Math.floor(Date.now() / 1000);
  const gasUsed = Math.floor(21000 + Math.random() * 50000);

  return {
    txHash,
    blockNumber,
    gasUsed,
    from: wallet.address,
    to: "EduChainContract",
    data,
    status: "success",
  };
}

/**
 * Register a certificate on the simulated smart contract
 */
async function registerCertificate(certificateId, blockHash, studentAddress) {
  const tx = await simulateTransaction({
    method: "registerCertificate",
    certificateId,
    blockHash,
    studentAddress,
  });

  contractState.records.set(certificateId, {
    blockHash,
    timestamp: new Date(),
    verifier: wallet.address,
    txHash: tx.txHash,
  });
  contractState.recordCount++;

  return {
    success: true,
    txHash: tx.txHash,
    blockNumber: tx.blockNumber,
    gasUsed: tx.gasUsed,
    contractAddress: wallet.address,
  };
}

/**
 * Verify a certificate exists on the simulated contract
 */
async function verifyOnContract(certificateId) {
  const record = contractState.records.get(certificateId);
  if (!record) {
    return { verified: false, message: "Record not found on contract" };
  }

  return {
    verified: true,
    certificateId,
    blockHash: record.blockHash,
    timestamp: record.timestamp,
    verifier: record.verifier,
    txHash: record.txHash,
  };
}

/**
 * Get contract statistics
 */
function getContractStats() {
  return {
    name: contractState.name,
    version: contractState.version,
    owner: contractState.owner,
    recordCount: contractState.recordCount,
    verificationFee: ethers.formatEther(contractState.verificationFee),
    network: process.env.ETH_RPC_URL ? "Live" : "Simulated (Local)",
    walletAddress: wallet.address,
  };
}

module.exports = {
  wallet,
  provider,
  contractState,
  simulateTransaction,
  registerCertificate,
  verifyOnContract,
  getContractStats,
};

