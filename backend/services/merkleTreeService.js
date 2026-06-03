/**
 * Merkle Tree Service for EduChain
 * Implements Merkle Tree for efficient document verification
 */

const crypto = require("crypto");

/**
 * Generate SHA-256 hash
 * @param {string|Buffer} data - Data to hash
 * @returns {string} Hex hash
 */
function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

/**
 * Create a leaf hash from data
 * @param {string} data - Document data or ID
 * @returns {string} Leaf hash
 */
function createLeafHash(data) {
  return sha256(data);
}

/**
 * Combine two hashes and create parent hash
 * @param {string} leftHash - Left child hash
 * @param {string} rightHash - Right child hash
 * @returns {string} Parent hash
 */
function combineHashes(leftHash, rightHash) {
  return sha256(leftHash + rightHash);
}

/**
 * Build Merkle Tree from leaf data
 * @param {string[]} leaves - Array of leaf data
 * @returns {Object} Merkle tree with root and levels
 */
function buildMerkleTree(leaves) {
  if (!leaves || leaves.length === 0) {
    return {
      root: "",
      tree: [],
      leafCount: 0,
      levels: 0,
    };
  }

  // Ensure even number of leaves by duplicating last if odd
  let leafArray = [...leaves];
  if (leafArray.length % 2 !== 0) {
    leafArray.push(leafArray[leafArray.length - 1]);
  }

  // Create leaf hashes
  let currentLevel = leafArray.map((leaf) => createLeafHash(leaf));
  const tree = [currentLevel];
  let level = 0;

  // Build tree bottom-up
  while (currentLevel.length > 1) {
    const nextLevel = [];
    for (let i = 0; i < currentLevel.length; i += 2) {
      const left = currentLevel[i];
      const right = i + 1 < currentLevel.length ? currentLevel[i + 1] : left;
      nextLevel.push(combineHashes(left, right));
    }
    currentLevel = nextLevel;
    tree.push(currentLevel);
    level++;
  }

  const root = currentLevel[0];

  return {
    root,
    tree,
    leafCount: leafArray.length,
    levels: level + 1,
  };
}

/**
 * Get Merkle root from tree
 * @param {Object} tree - Merkle tree object
 * @returns {string} Merkle root
 */
function getMerkleRoot(tree) {
  return tree?.root || "";
}

/**
 * Generate Merkle proof for a leaf
 * @param {number} leafIndex - Index of the leaf
 * @param {Object} tree - Merkle tree object
 * @returns {Object} Merkle proof
 */
function generateMerkleProof(leafIndex, tree) {
  if (!tree || !tree.tree || tree.tree.length === 0) {
    return {
      valid: false,
      error: "Invalid tree",
    };
  }

  const proof = [];
  let index = leafIndex;

  // Traverse from leaf to root
  for (let level = 0; level < tree.tree.length - 1; level++) {
    const currentLevel = tree.tree[level];
    const siblingIndex = index % 2 === 0 ? index + 1 : index - 1;
    
    if (siblingIndex < currentLevel.length) {
      proof.push({
        side: index % 2 === 0 ? "right" : "left",
        hash: currentLevel[siblingIndex],
        level: level,
      });
    }
    
    index = Math.floor(index / 2);
  }

  return {
    valid: true,
    root: tree.root,
    leafIndex,
    proof,
  };
}

/**
 * Verify a Merkle proof
 * @param {string} leafData - Original leaf data
 * @param {Object} proof - Merkle proof object
 * @returns {boolean} Verification result
 */
function verifyMerkleProof(leafData, proof) {
  if (!proof || !proof.valid || !proof.proof) {
    return false;
  }

  let currentHash = createLeafHash(leafData);

  for (let i = 0; i < proof.proof.length; i++) {
    const step = proof.proof[i];
    if (step.side === "left") {
      currentHash = combineHashes(step.hash, currentHash);
    } else {
      currentHash = combineHashes(currentHash, step.hash);
    }
  }

  return currentHash === proof.root;
}

/**
 * Add a new leaf to existing tree
 * @param {Object} existingTree - Existing Merkle tree
 * @param {string} newLeaf - New leaf data
 * @returns {Object} Updated tree
 */
function addLeafToTree(existingTree, newLeaf) {
  if (!existingTree || !existingTree.tree || existingTree.tree.length === 0) {
    return buildMerkleTree([newLeaf]);
  }

  // Get all existing leaves (bottom level)
  const leaves = existingTree.tree[0];
  
  // Create new tree with all leaves plus new one
  const newLeaves = [...leaves];
  return buildMerkleTree(newLeaves);
}

/**
 * Verify document using Merkle tree and stored root
 * @param {string} documentHash - Document hash to verify
 * @param {string} storedRoot - Merkle root stored on blockchain
 * @param {string} documentId - Document ID for proof generation
 * @param {Object} tree - Merkle tree
 * @returns {Object} Verification result
 */
function verifyDocument(documentHash, storedRoot, documentId, tree) {
  // Find the leaf index
  const leafHash = createLeafHash(documentHash);
  let leafIndex = -1;

  if (tree && tree.tree && tree.tree[0]) {
    leafIndex = tree.tree[0].indexOf(leafHash);
  }

  // If not found, search by document ID
  if (leafIndex === -1 && documentId) {
    return {
      verified: false,
      reason: "Document not found in Merkle tree",
    };
  }

  // Generate proof and verify
  const proof = leafIndex >= 0 ? generateMerkleProof(leafIndex, tree) : null;

  if (!proof || !proof.valid) {
    return {
      verified: false,
      reason: "Could not generate proof",
    };
  }

  // Verify the proof
  const isValid = verifyMerkleProof(documentHash, proof);

  // Compare root with stored
  const rootMatches = proof.root.toLowerCase() === storedRoot.toLowerCase();

  return {
    verified: isValid && rootMatches,
    rootMatches,
    proofValid: isValid,
    storedRoot,
    computedRoot: proof.root,
    proof: proof.proof,
  };
}

/**
 * Batch create Merkle roots for multiple documents
 * @param {Array} documents - Array of document hashes
 * @returns {Array} Array of Merkle trees with roots
 */
function batchCreateMerkleRoots(documents) {
  if (!documents || documents.length === 0) {
    return [];
  }

  // Single tree for all documents
  const tree = buildMerkleTree(documents);

  return [
    {
      documentCount: documents.length,
      merkleRoot: tree.root,
      tree: tree,
    },
  ];
}

/**
 * Create root for storage on blockchain
 * @param {Array} documentHashes - Array of document hashes
 * @returns {string} Merkle root
 */
function createStorageRoot(documentHashes) {
  if (!documentHashes || documentHashes.length === 0) {
    return sha256("empty");
  }

  const tree = buildMerkleTree(documentHashes);
  return tree.root;
}

/**
 * Serialize Merkle tree for storage
 * @param {Object} tree - Merkle tree object
 * @returns {Object} Serialized tree
 */
function serializeTree(tree) {
  return {
    root: tree.root,
    leafCount: tree.leafCount,
    levels: tree.levels,
    tree: tree.tree.map((level) => level.join(",")),
  };
}

/**
 * Deserialize Merkle tree from storage
 * @param {Object} serialized - Serialized tree
 * @returns {Object} Merkle tree object
 */
function deserializeTree(serialized) {
  if (!serialized || !serialized.tree) {
    return null;
  }

  return {
    root: serialized.root,
    leafCount: serialized.leafCount,
    levels: serialized.levels,
    tree: serialized.tree.map((level) => level.split(",")),
  };
}

module.exports = {
  sha256,
  createLeafHash,
  combineHashes,
  buildMerkleTree,
  getMerkleRoot,
  generateMerkleProof,
  verifyMerkleProof,
  addLeafToTree,
  verifyDocument,
  batchCreateMerkleRoots,
  createStorageRoot,
  serializeTree,
  deserializeTree,
};
