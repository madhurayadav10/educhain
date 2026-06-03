const express = require("express");
const Document = require("../models/Document");
const Log = require("../models/Log");
const { protect, requireRole } = require("../middleware/auth");
const crypto = require("crypto");

const router = express.Router();

// @route   POST /api/share/create
// @desc    Create a share link for a document
router.post("/create", protect, async (req, res) => {
  try {
    const { documentId, expiryDays } = req.body;

    if (!documentId) {
      return res.status(400).json({ message: "Document ID is required" });
    }

    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    // Verify ownership or admin/institute access
    if (document.ownerId.toString() !== req.user._id.toString() && 
        req.user.role !== "admin" && 
        req.user.role !== "institute") {
      return res.status(403).json({ message: "Not authorized to share this document" });
    }

    // Generate unique share ID
    const shareId = crypto.randomBytes(8).toString("hex");
    const expiryDate = expiryDays 
      ? new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // Default 30 days

    document.shareId = shareId;
    document.shareExpiry = expiryDate;
    document.isShared = true;
    await document.save();

    // Log the share action
    await Log.create({
      action: "Document Shared",
      user: req.user.name || req.user.email,
      role: req.user.role,
      target: document.name,
      hash: document.hash || "—",
    });

    res.json({
      success: true,
      shareId,
      shareLink: `/verify/${shareId}`,
      expiresAt: expiryDate,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/share/:shareId
// @desc    Get shared document by share ID
router.get("/:shareId", async (req, res) => {
  try {
    const { shareId } = req.params;

    const document = await Document.findOne({ shareId })
      .populate("ownerId", "name email");

    if (!document) {
      return res.status(404).json({ message: "Document not found or link expired" });
    }

    // Check expiry
    if (document.shareExpiry && new Date() > document.shareExpiry) {
      return res.status(410).json({ message: "Share link has expired" });
    }

    res.json({
      success: true,
      document: {
        id: document._id,
        name: document.name,
        description: document.description,
        fileType: document.fileType,
        hash: document.hash,
        blockchainTx: document.blockchainTx,
        createdAt: document.createdAt,
        owner: document.ownerId?.name,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/share/revoke/:documentId
// @desc    Revoke a share link
router.put("/revoke/:documentId", protect, async (req, res) => {
  try {
    const document = await Document.findById(req.params.documentId);
    
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    // Verify ownership
    if (document.ownerId.toString() !== req.user._id.toString() && 
        req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    document.shareId = null;
    document.shareExpiry = null;
    document.isShared = false;
    await document.save();

    await Log.create({
      action: "Share Revoked",
      user: req.user.name || req.user.email,
      role: req.user.role,
      target: document.name,
      hash: document.hash || "—",
    });

    res.json({ success: true, message: "Share link revoked" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/share/my-shares
// @desc    Get all shared documents for current user
router.get("/my/shares", protect, async (req, res) => {
  try {
    const documents = await Document.find({ 
      ownerId: req.user._id,
      isShared: true 
    }).sort({ createdAt: -1 });

    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
