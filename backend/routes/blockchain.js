
const express = require("express");
const crypto = require("crypto");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
successResponse,
errorResponse,
} = require("../utils/response");
const createLog = require("../utils/createLog");
// =========================================
// BLOCKCHAIN STORAGE
// =========================================
let blockchain = [];
// =========================================
// HASH GENERATOR
// =========================================
const generateHash = (
index,
timestamp,
data,
previousHash,
nonce
) => {
return crypto
.createHash("sha256")
.update(
`${index}${timestamp}${JSON.stringify(
data
)}${previousHash}${nonce}`
)
.digest("hex");
};
// =========================================
// MINE BLOCK
1
// =========================================
const mineBlock = (
index,
timestamp,
data,
previousHash
) => {
let nonce = 0;
let hash = generateHash(
index,
timestamp,
data,
previousHash,
nonce
);
// Difficulty: 4 leading zeros
while (!hash.startsWith("0000")) {
nonce++;
hash = generateHash(
index,
timestamp,
data,
previousHash,
nonce
);
}
return {
nonce,
hash,
};
};
// =========================================
// VALIDATE CHAIN
// =========================================
const isChainValid = () => {
for (let i = 1; i < blockchain.length; i++) {
const currentBlock = blockchain[i];
const previousBlock = blockchain[i - 1];
const recalculatedHash = generateHash(
currentBlock.index,
currentBlock.timestamp,
currentBlock.data,
currentBlock.previousHash,
currentBlock.nonce
);
// Validate current hash
if (currentBlock.hash !== recalculatedHash) {
return false;
}
// Validate chain linking
if (
currentBlock.previousHash !== previousBlock.hash
) {
return false;
}
}
return true;
};
// =========================================
// CREATE GENESIS BLOCK
// =========================================
const createGenesisBlock = () => {
if (blockchain.length > 0) return;
const timestamp = new Date().toISOString();
const genesisData = {
message: "Genesis Block",
};
const mined = mineBlock(
0,
timestamp,
genesisData,
"0"
);
blockchain.push({
index: 0,
timestamp,
data: genesisData,
previousHash: "0",
nonce: mined.nonce,
hash: mined.hash,
});
};
createGenesisBlock();
// =========================================
// GET FULL BLOCKCHAIN
// =========================================
router.get("/", protect, async (req, res) => {
try {
const valid = isChainValid();
return successResponse(
res,
{
totalBlocks: blockchain.length,
valid,
chain: blockchain,
},
"Blockchain fetched successfully"
);
} catch (error) {
return errorResponse(
res,
error.message || "Failed to fetch blockchain",
500
);
}
});
// =========================================
// ADD BLOCK
// =========================================
router.post(
"/mine",
protect,
async (req, res) => {
try {
const {
studentName,
course,
documentName,
status,
} = req.body;
// ==============================
// VALIDATION
// ==============================
if (!studentName || !course || !documentName) {
return errorResponse(
res,
"Missing required blockchain fields",
400
);
}
const previousBlock =
blockchain[blockchain.length - 1];
const newIndex = blockchain.length;
const timestamp = new Date().toISOString();
const blockData = {
studentName,
course,
documentName,
status: status || "verified",
};
// ==============================
// MINE BLOCK
// ==============================
const mined = mineBlock(
newIndex,
timestamp,
blockData,
previousBlock.hash
);
const newBlock = {
index: newIndex,
timestamp,
data: blockData,
previousHash: previousBlock.hash,
nonce: mined.nonce,
hash: mined.hash,
};
blockchain.push(newBlock);
await createLog({
  action: "Block Mined",
  user: "System",
  role: "blockchain",
  target: `Block #${newBlock.index}`,
  blockHash: newBlock.hash,
  type: "blockchain",
});
// ==============================
// FINAL VALIDATION
// ==============================
const valid = isChainValid();
if (!valid) {
blockchain.pop();
return errorResponse(
res,
"Blockchain validation failed",
500
);
}
// ==============================
// LOGGING
// ==============================
await createLog({
action: "Blockchain Block Mined",
user: req.user.name || req.user.email,
role: req.user.role,
target: documentName,
blockHash: newBlock.hash,
});
// ==============================
// SUCCESS
// ==============================
return successResponse(
res,
{
block: newBlock,
valid,
},
"Block mined successfully"
);
} catch (error) {
console.log("BLOCKCHAIN ERROR:", error);
return errorResponse(
res,
error.message || "Blockchain mining failed",
500
);
}
}
);
// =========================================
// VALIDATE BLOCKCHAIN
// =========================================
router.get(
"/validate",
protect,
async (req, res) => {
try {
const valid = isChainValid();
return successResponse(
res,
{
valid,
totalBlocks: blockchain.length,
},
valid
? "Blockchain is valid"
: "Blockchain integrity failed"
);
} catch (error) {
return errorResponse(
res,
error.message || "Validation failed",
500
);
}
}
);
module.exports = router;
