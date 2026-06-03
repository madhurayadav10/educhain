/**
 * Document Hash Generation Service
 * Generates SHA-256 hashes for documents
 */

const crypto = require("crypto");
const fs = require("fs");

/**
 * Generate SHA-256 hash from file path
 * @param {string} filePath - Path to the file
 * @returns {Promise<{success: boolean, hash: string, error: string}>}
 */
async function generateFileHash(filePath) {
  return new Promise((resolve) => {
    try {
      if (!fs.existsSync(filePath)) {
        resolve({ success: false, hash: "", error: "File not found" });
        return;
      }

      const fileBuffer = fs.readFileSync(filePath);
      const hashSum = crypto.createHash("sha256");
      hashSum.update(fileBuffer);
      const hash = hashSum.digest("hex");

      resolve({ success: true, hash, error: "" });
    } catch (error) {
      resolve({ success: false, hash: "", error: error.message });
    }
  });
}

/**
 * Generate SHA-256 hash from string content
 * @param {string} content - String content to hash
 * @returns {string}
 */
function generateStringHash(content) {
  return crypto.createHash("sha256").update(content).digest("hex");
}

/**
 * Generate SHA-256 hash from buffer
 * @param {Buffer} buffer - Buffer content to hash
 * @returns {string}
 */
function generateBufferHash(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

/**
 * Verify if a hash matches the document
 * @param {string} filePath - Path to the file
 * @param {string} expectedHash - Expected hash to compare
 * @returns {Promise<{success: boolean, match: boolean}>}
 */
async function verifyFileHash(filePath, expectedHash) {
  const result = await generateFileHash(filePath);
  if (!result.success) {
    return { success: false, match: false };
  }
  return { success: true, match: result.hash === expectedHash };
}

module.exports = {
  generateFileHash,
  generateStringHash,
  generateBufferHash,
  verifyFileHash,
};
