const fs = require("fs");
const crypto = require("crypto");

const Document = require("../models/Document");
const Log = require("../models/Log");
const { storeOnBlockchain } = require("../services/blockchainService");
const { successResponse, errorResponse } = require("../utils/response");
const createLog = require("../utils/createLog");


function generateSha256(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(fileBuffer).digest("hex");
}

// Upload or replace document
// Replacement logic: ownerId + document name (no hash matching)
exports.uploadDocument = async (req, res) => {
  try {
    const { studentName } = req.body;
    const { name, description } = req.body;

    if (!req.user) {
      return errorResponse(res, "Not authorized", 401);

    }

    // Frontend currently sends `name` as document name.
    // To be safe, accept either `name` or `studentName`.
    const documentName = (name || studentName || "").trim();

    if (!req.file) {
      return errorResponse(res, "No file uploaded", 400);

    }

    if (!documentName) {
      return errorResponse(res, "Document name is required", 400);

    }

    const filePath = req.file.path;
    const hash = generateSha256(filePath);

    // 1) Find existing by ownerId + document name
    const existingDoc = await Document.findOne({
      ownerId: req.user._id,
      name: documentName,
    });

    // 2) Blockchain store (simulated) - update tx fields on both replace & new
    let blockchainResult = {
      txHash: "",
      contractAddress: "",
      success: true,
      network: "",
    };
    try {
      blockchainResult = await storeOnBlockchain(hash, req.user._id.toString());
    } catch (e) {
      // continue without blockchain
      blockchainResult = { txHash: "", contractAddress: "", success: false };
    }

    // 3) Replace
    if (existingDoc) {
      // Delete previous file
      try {
        if (existingDoc.filePath && fs.existsSync(existingDoc.filePath)) {
          fs.unlinkSync(existingDoc.filePath);
        }
      } catch (e) {
        // non-fatal
      }

      existingDoc.filePath = filePath;
      existingDoc.originalName = req.file.originalname;
      existingDoc.fileType = req.file.mimetype;
      existingDoc.fileSize = req.file.size;
      existingDoc.hash = hash;
      existingDoc.blockchainTx = blockchainResult.txHash || "";
      existingDoc.contractAddress = blockchainResult.contractAddress || "";
      existingDoc.description = description || "";

      // Keep share flags as-is? For simplicity, mark not shared on replacement
      // so institutes will see the latest after re-sharing.
      existingDoc.isShared = false;
      existingDoc.shareId = null;
      existingDoc.shareExpiry = null;

      existingDoc.status = "pending";

      await existingDoc.save();

      await createLog({
        action: "Document Replaced",
        user: req.user.name || req.user.email,
        role: req.user.role,
        target: documentName,
        blockHash: hash,
      });

      return successResponse(
        res,
        {
          id: existingDoc._id,
          name: existingDoc.name,
          description: existingDoc.description,
          fileType: existingDoc.fileType,
          fileSize: existingDoc.fileSize,
          hash: existingDoc.hash,
          blockchainTx: existingDoc.blockchainTx,
          filePath: existingDoc.filePath,
          isShared: existingDoc.isShared,
          createdAt: existingDoc.createdAt,
        },
        "Document replaced successfully"
      );
    }

    // 4) New document
    const document = await Document.create({
      ownerId: req.user._id,
      name: documentName,
      description: description || "",
      filePath,
      originalName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      hash,
      blockchainTx: blockchainResult.txHash || "",
      contractAddress: blockchainResult.contractAddress || "",
      status: "pending",
      isShared: false,
    });

    await Log.create({
      action: "Document Uploaded",
      user: req.user.name || req.user.email,
      role: req.user.role,
      target: documentName,
      hash,
    });

    return res.status(201).json({
      success: true,
      message: "Document uploaded successfully",
      document,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({ success: false, message: error.message || "Upload failed" });
  }
};

// Get institute documents (shared documents only)
exports.getInstituteDocuments = async (req, res) => {
  try {
    // This system currently uses isShared flag only.
    // If you later add `sharedWithInstitute` we can filter by instituteName.
    const documents = await Document.find({ isShared: true })
      .sort({ createdAt: -1 })
      .populate("ownerId", "name email");

    res.status(200).json({ success: true, documents });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to fetch documents" });
  }
};

