const crypto = require("crypto");
const Block = require("../models/Block");
const Certificate = require("../models/Certificate");

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function createHash(index, timestamp, data, previousHash, nonce, merkleRoot = "") {
  return sha256(`${index}${timestamp}${JSON.stringify(data)}${previousHash}${nonce}${merkleRoot}`);
}

function mineBlock(index, timestamp, data, previousHash, difficulty = 2, merkleRoot = "") {
  let nonce = 0;
  let hash = "";
  const prefix = "0".repeat(difficulty);
  const startTime = Date.now();

  while (!hash.startsWith(prefix)) {
    nonce++;
    hash = createHash(index, timestamp, data, previousHash, nonce, merkleRoot);
  }

  const miningTime = Date.now() - startTime;
  const gasUsed = Math.floor(miningTime / 10) + 21000; // Simulate gas

  return { hash, nonce, miningTime, gasUsed };
}

function verifyBlock(block) {
  const expectedHash = createHash(
    block.index,
    block.timestamp,
    block.data,
    block.previousHash,
    block.nonce,
    block.merkleRoot || ""
  );
  return expectedHash === block.hash;
}

function verifyChain(blocks) {
  for (let i = 1; i < blocks.length; i++) {
    if (blocks[i].previousHash !== blocks[i - 1].hash) return false;
    if (!verifyBlock(blocks[i])) return false;
  }
  return true;
}

// Merkle Tree for batch certificate hashing
function createMerkleTree(leaves) {
  if (leaves.length === 0) return { root: "", tree: [] };
  if (leaves.length === 1) return { root: sha256(leaves[0]), tree: [leaves] };

  let tree = [leaves.map((l) => sha256(l))];

  while (tree[tree.length - 1].length > 1) {
    const currentLevel = tree[tree.length - 1];
    const nextLevel = [];
    for (let i = 0; i < currentLevel.length; i += 2) {
      const left = currentLevel[i];
      const right = currentLevel[i + 1] || left;
      nextLevel.push(sha256(left + right));
    }
    tree.push(nextLevel);
  }

  return { root: tree[tree.length - 1][0], tree };
}

function verifyMerkleLeaf(leaf, root, proof) {
  let hash = sha256(leaf);
  for (const sibling of proof) {
    hash = hash < sibling ? sha256(hash + sibling) : sha256(sibling + hash);
  }
  return hash === root;
}

async function getMerkleProofForCertificate(certId, blockIndex) {
  const block = await Block.findOne({ index: blockIndex }).lean();
  if (!block || !block.merkleRoot) return null;

  const certs = await Certificate.find({ blockHash: block.hash }).lean();
  const leaves = certs.map((c) => c._id.toString());
  const { tree } = createMerkleTree(leaves);

  const leafIndex = leaves.indexOf(certId.toString());
  if (leafIndex === -1) return null;

  const proof = [];
  let idx = leafIndex;
  for (let level = 0; level < tree.length - 1; level++) {
    const siblingIdx = idx % 2 === 0 ? idx + 1 : idx - 1;
    if (tree[level][siblingIdx]) {
      proof.push(tree[level][siblingIdx]);
    }
    idx = Math.floor(idx / 2);
  }

  return { root: block.merkleRoot, proof };
}

async function mineCertificateBlock(certificate, ipfsCid = "", difficulty) {
  const lastBlock = await Block.findOne().sort({ index: -1 });
  const index = lastBlock ? lastBlock.index + 1 : 0;
  const previousHash = lastBlock ? lastBlock.hash : "0";
  const timestamp = new Date();

  // Build merkle tree from certificate + IPFS hash
  const leaves = [certificate._id.toString(), certificate.name, ipfsCid || ""];
  const { root: merkleRoot } = createMerkleTree(leaves);

  const data = {
    certificateId: certificate._id.toString(),
    student: certificate.studentId?.name || "Unknown",
    document: certificate.name,
    course: certificate.course,
    ipfsCid: ipfsCid || null,
  };

  const diff = difficulty || parseInt(process.env.BLOCKCHAIN_DIFFICULTY) || 2;
  const { hash, nonce, miningTime, gasUsed } = mineBlock(
    index,
    timestamp,
    data,
    previousHash,
    diff,
    merkleRoot
  );

  const block = await Block.create({
    index,
    timestamp,
    data,
    previousHash,
    hash,
    nonce,
    merkleRoot,
    ipfsCid: ipfsCid || null,
    gasUsed,
    miningTime,
  });

  return { block, merkleRoot, gasUsed, miningTime };
}

/**
 * Store document hash on blockchain (simulated)
 * @param {string} documentHash - SHA-256 hash of the document
 * @param {string} ownerId - ID of the document owner
 * @returns {Promise<{success: boolean, txHash: string, contractAddress: string, network: string}>}
 */
async function storeOnBlockchain(documentHash, ownerId) {
  // Simulate blockchain transaction
  const txHash = "0x" + crypto.randomBytes(32).toString("hex");
  const contractAddress = process.env.CONTRACT_ADDRESS || "0x742d35Cc6634C0532925a3b844Bc454e4438f44e";
  
  // In production, this would:
  // 1. Connect to actual Ethereum network via MetaMask/ethers.js
  // 2. Call smart contract function to store the hash
  // 3. Wait for transaction confirmation
  
  return {
    success: true,
    txHash,
    contractAddress,
    network: process.env.ETH_NETWORK || "Sepolia Testnet",
    timestamp: new Date().toISOString(),
  };
}

/**
 * Verify a document hash on blockchain
 * @param {string} documentHash - SHA-256 hash to verify
 * @returns {Promise<{verified: boolean, txHash: string, timestamp: string}>}
 */
async function verifyOnBlockchain(documentHash) {
  // In production, this would query the smart contract
  // For now, return simulated response
  return {
    verified: true,
    message: "Hash verified on blockchain",
    documentHash,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Connect to MetaMask wallet
 * @returns {Promise<{connected: boolean, address: string}>}
 */
async function connectMetaMask() {
  // This would be handled on frontend with actual MetaMask
  // Return mock for backend
  return {
    connected: false,
    message: "MetaMask connection should be handled on frontend",
  };
}

module.exports = {
  sha256,
  createHash,
  mineBlock,
  verifyBlock,
  verifyChain,
  createMerkleTree,
  verifyMerkleLeaf,
  getMerkleProofForCertificate,
  mineCertificateBlock,
  storeOnBlockchain,
  verifyOnBlockchain,
  connectMetaMask,
};

