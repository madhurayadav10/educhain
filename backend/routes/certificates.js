const express = require("express");
const Certificate = require("../models/Certificate");
const Block = require("../models/Block");
const Log = require("../models/Log");
const { mineCertificateBlock } = require("../services/blockchainService");
const { uploadFile, uploadJSON, getGatewayUrl } = require("../services/ipfsService");
const { registerCertificate } = require("../contracts/EduChainContract");
const { protect, requireRole } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

// @route   POST /api/certificates/upload
// @desc    Upload a certificate/document (stores file on IPFS)
router.post("/upload", protect, requireRole("student"), upload.single("file"), async (req, res) => {
  try {
    const { name, course, institute } = req.body;

    // Upload file to IPFS
    let ipfsResult = { success: false, cid: "", url: "" };
    if (req.file) {
      ipfsResult = await uploadFile(req.file.path, { name: name || "document" });
      if (!ipfsResult.success) {
        return res.status(500).json({ message: "IPFS upload failed", error: ipfsResult.error });
      }
    }

    // Upload metadata to IPFS
    const metadata = {
      name,
      course,
      institute,
      studentId: req.user._id.toString(),
      timestamp: new Date().toISOString(),
      fileCid: ipfsResult.cid || null,
    };
    const metaResult = await uploadJSON(metadata, { name: `${name}_metadata` });

    const certificate = await Certificate.create({
      studentId: req.user._id,
      name,
      course,
      institute,
      filePath: req.file ? req.file.path : "",
      ipfsHash: ipfsResult.cid || "",
      ipfsUrl: ipfsResult.url || "",
      metadataCid: metaResult.cid || "",
      status: "pending",
    });

    res.status(201).json({
      success: true,
      certificate,
      ipfs: {
        fileCid: ipfsResult.cid,
        fileUrl: ipfsResult.url,
        metadataCid: metaResult.cid,
        metadataUrl: metaResult.url,
        mock: ipfsResult.mock || false,
      },
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/certificates
// @desc    Get certificates (student sees own, institute sees all)
router.get("/", protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "student") {
      query.studentId = req.user._id;
    }
    const certificates = await Certificate.find(query)
      .populate("studentId", "name email")
      .sort({ createdAt: -1 });
    res.json(certificates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/certificates/:id/verify
// @desc    Verify a certificate (institute/admin) — mines block + IPFS + contract
router.put("/:id/verify", protect, requireRole("institute", "admin"), async (req, res) => {
  try {
    const { status } = req.body; // "verified" or "rejected"
    const cert = await Certificate.findById(req.params.id).populate("studentId", "name email");
    if (!cert) return res.status(404).json({ message: "Certificate not found" });

    cert.status = status;

    let blockInfo = null;
    let contractInfo = null;

    if (status === "verified") {
      // Mine a block with Merkle root and IPFS CID
      const { block, merkleRoot, gasUsed, miningTime } = await mineCertificateBlock(
        cert,
        cert.ipfsHash
      );

      cert.blockHash = block.hash;

      // Register on simulated smart contract
      contractInfo = await registerCertificate(
        cert._id.toString(),
        block.hash,
        cert.studentId?.email || "unknown"
      );
      cert.txHash = contractInfo.txHash;

      blockInfo = {
        index: block.index,
        hash: block.hash,
        merkleRoot,
        gasUsed,
        miningTime,
        previousHash: block.previousHash,
        txHash: contractInfo.txHash,
      };
    }

    await cert.save();

    // Log the action
    await Log.create({
      action: status === "verified" ? "Document Verified" : "Document Rejected",
      user: req.user.name || req.user.email,
      role: req.user.role,
      target: `${cert.studentId.name} - ${cert.name}`,
      hash: cert.blockHash || "—",
    });

    res.json({
      success: true,
      certificate: cert,
      blockchain: blockInfo,
      contract: contractInfo,
    });
  } catch (error) {
    console.error("Verify error:", error);
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/certificates/:id/share
// @desc    Share a verified certificate
router.put("/:id/share", protect, requireRole("institute", "admin"), async (req, res) => {
  try {
    const cert = await Certificate.findById(req.params.id);
    if (!cert) return res.status(404).json({ message: "Certificate not found" });
    if (cert.status !== "verified") {
      return res.status(400).json({ message: "Only verified documents can be shared" });
    }
    cert.shared = true;
    await cert.save();

    await Log.create({
      action: "Record Shared",
      user: req.user.name || req.user.email,
      role: req.user.role,
      target: cert.name,
      hash: cert.blockHash || "—",
    });

    res.json({ success: true, certificate: cert });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/certificates/ipfs-gateway/:cid
// @desc    Get IPFS gateway URL for a certificate CID
router.get("/ipfs-gateway/:cid", protect, async (req, res) => {
  try {
    const url = getGatewayUrl(req.params.cid);
    if (!url) return res.status(400).json({ message: "Invalid CID" });
    res.json({ success: true, url });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

