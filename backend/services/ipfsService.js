const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const crypto = require("crypto");

const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.PINATA_SECRET_KEY;
const USE_MOCK = !PINATA_API_KEY || !PINATA_SECRET_KEY;

// Generate a deterministic mock CID from file content
function generateMockCid(buffer) {
  const hash = crypto.createHash("sha256").update(buffer).digest("hex");
  return `Qm${hash.slice(0, 44)}`;
}

/**
 * Upload file buffer to IPFS via Pinata
 * Falls back to mock CID if no Pinata keys are configured
 */
async function uploadFile(filePath, metadata = {}) {
  try {
    const buffer = fs.readFileSync(filePath);

    // Mock mode: generate deterministic CID without network call
    if (USE_MOCK) {
      const mockCid = generateMockCid(buffer);
      console.log(`[IPFS MOCK] Generated CID: ${mockCid} for ${filePath}`);
      return {
        success: true,
        cid: mockCid,
        url: `https://gateway.pinata.cloud/ipfs/${mockCid}`,
        mock: true,
      };
    }

    // Real Pinata upload
    const formData = new FormData();
    formData.append("file", fs.createReadStream(filePath));
    formData.append(
      "pinataMetadata",
      JSON.stringify({ name: metadata.name || "EduChain Document", ...metadata })
    );

    const response = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", formData, {
      maxBodyLength: Infinity,
      headers: {
        ...formData.getHeaders(),
        pinata_api_key: PINATA_API_KEY,
        pinata_secret_api_key: PINATA_SECRET_KEY,
      },
    });

    const cid = response.data.IpfsHash;
    return {
      success: true,
      cid,
      url: `https://gateway.pinata.cloud/ipfs/${cid}`,
      mock: false,
    };
  } catch (error) {
    console.error("IPFS upload error:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Upload JSON metadata to IPFS
 */
async function uploadJSON(jsonData, metadata = {}) {
  try {
    if (USE_MOCK) {
      const mockCid = generateMockCid(Buffer.from(JSON.stringify(jsonData)));
      console.log(`[IPFS MOCK] Generated JSON CID: ${mockCid}`);
      return {
        success: true,
        cid: mockCid,
        url: `https://gateway.pinata.cloud/ipfs/${mockCid}`,
        mock: true,
      };
    }

    const response = await axios.post(
      "https://api.pinata.cloud/pinning/pinJSONToIPFS",
      {
        pinataContent: jsonData,
        pinataMetadata: { name: metadata.name || "EduChain Metadata", ...metadata },
      },
      {
        headers: {
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_SECRET_KEY,
        },
      }
    );

    const cid = response.data.IpfsHash;
    return {
      success: true,
      cid,
      url: `https://gateway.pinata.cloud/ipfs/${cid}`,
      mock: false,
    };
  } catch (error) {
    console.error("IPFS JSON upload error:", error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Get IPFS gateway URL for a CID
 */
function getGatewayUrl(cid) {
  if (!cid) return null;
  return `https://gateway.pinata.cloud/ipfs/${cid}`;
}

module.exports = {
  uploadFile,
  uploadJSON,
  getGatewayUrl,
  USE_MOCK,
};

