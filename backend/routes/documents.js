const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const router = express.Router();

const Document = require("../models/Document");

const upload = require("../middleware/upload");
const { protect } = require("../middleware/auth");

const createLog = require("../utils/createLog");

// @route   GET /api/documents/verified
// @desc    Get all verified documents (for institutes to share)
router.get("/verified", protect, async (req, res) => {
  try {
    if (req.user.role !== "institute" && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    const documents = await Document.find({ status: "verified" })
      .populate("ownerId", "name email")
      .sort({ updatedAt: -1 });

    res.json({ success: true, documents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============================
// Generate SHA256 Hash
// ============================

const generateFileHash = (filePath) => {
  const fileBuffer =
    fs.readFileSync(filePath);

  return crypto
    .createHash("sha256")
    .update(fileBuffer)
    .digest("hex");
};

// ============================
// Upload Document
// ============================

router.post(
  "/upload",
  protect,
  upload.single("file"),
  async (req, res) => {
    try {
      console.log(
        "BODY:",
        req.body
      );

      console.log(
        "FILE:",
        req.file
      );

      const {
        name,
        description = "",
        course = "",
      } = req.body;

      // ============================
      // Validation
      // ============================

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message:
            "Unauthorized user",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message:
            "No file uploaded",
        });
      }

      if (!name) {
        return res.status(400).json({
          success: false,
          message:
            "Document name required",
        });
      }

      // ============================
      // File Exists Check
      // ============================

      const filePath =
        req.file.path;

      if (
        !fs.existsSync(filePath)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Uploaded file missing",
        });
      }

      // ============================
      // Generate Hash
      // ============================

      const hash =
        generateFileHash(
          filePath
        );

      console.log(
        "Generated Hash:",
        hash
      );

      // ============================
      // Existing Document Check
      // ============================

      const existingDoc =
        await Document.findOne({
          ownerId:
            req.user._id,
          name,
        });

      // ============================
      // Replace Existing
      // ============================

      if (existingDoc) {
        try {
          if (
            existingDoc.filePath &&
            fs.existsSync(
              existingDoc.filePath
            )
          ) {
            fs.unlinkSync(
              existingDoc.filePath
            );
          }
        } catch (err) {
          console.log(
            "Old file delete failed"
          );
        }

        existingDoc.name = name;
        existingDoc.description =
          description;

        existingDoc.course =
          course;

        existingDoc.filePath =
          filePath;

        existingDoc.originalName =
          req.file.originalname;

        existingDoc.fileType =
          req.file.mimetype;

        existingDoc.fileSize =
          req.file.size;

        existingDoc.hash = hash;

        existingDoc.status =
          "pending";

        await existingDoc.save();

        // ============================
        // Log
        // ============================

        await createLog({
          action:
            "Document Replaced",

          user:
            req.user.name ||
            req.user.email,

          role: req.user.role,

          target: name,

          blockHash: hash,

          type: "system",
        });

        return res.status(200).json({
          success: true,

          message:
            "Document replaced successfully",

          data: existingDoc,

          document:
            existingDoc,
        });
      }

      // ============================
      // Create Document
      // ============================

      const document =
        await Document.create({
          ownerId:
            req.user._id,

          name,

          description,

          course,

          filePath,

          originalName:
            req.file.originalname,

          fileType:
            req.file.mimetype,

          fileSize:
            req.file.size,

          hash,

          status: "pending",

          isShared: false,
        });

      // ============================
      // Log
      // ============================

      await createLog({
        action:
          "Document Uploaded",

        user:
          req.user.name ||
          req.user.email,

        role: req.user.role,

        target: name,

        blockHash: hash,

        type: "system",
      });

      // ============================
      // Success
      // ============================

      return res.status(201).json({
        success: true,

        message:
          "Document uploaded successfully",

        data: document,

        document,
      });
    } catch (error) {
      console.error(
        "UPLOAD ERROR:",
        error
      );

      return res.status(500).json({
        success: false,

        message:
          error.message ||
          "Upload failed",
      });
    }
  }
);

// ============================
// Get My Documents
// ============================

router.get(
  "/",
  protect,
  async (req, res) => {
    try {
      const documents =
        await Document.find({
          ownerId:
            req.user._id,
        }).sort({
          createdAt: -1,
        });

      return res.json({
        success: true,

        message:
          "Documents fetched successfully",

        data: documents,

        documents,
      });
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        success: false,

        message:
          "Failed to fetch documents",
      });
    }
  }
);


// ============================
// Shared Documents (For Institute/Admin)
// ============================

router.get(
  "/shared/all",
  protect,
  async (req, res) => {
    try {
      const documents = await Document.find({ isShared: true })
        .populate("ownerId", "name email")
        .sort({ createdAt: -1 });

      return res.json({
        success: true,
        documents,
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
);

// Alias for compatibility
router.get(
  "/institute/shared",
  protect,
  async (req, res) => {
    try {
      const documents = await Document.find({ isShared: true })
        .populate("ownerId", "name email")
        .sort({ createdAt: -1 });

      return res.json({
        success: true,
        message: "Shared documents fetched",
        data: documents,
        documents,
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
);

// Route requested by frontend institute dashboard
router.get(
  "/institute-documents/:instituteName",
  protect,
  async (req, res) => {
    try {
      // For now, return all shared documents regardless of institute name
      // since the system seems to be global for this mini-project.
      const documents = await Document.find({ isShared: true })
        .populate("ownerId", "name email")
        .sort({ createdAt: -1 });

      // Format for frontend expectations
      const formattedDocs = documents.map(doc => ({
        _id: doc._id,
        studentName: doc.ownerId?.name || "Unknown",
        course: doc.course || "N/A",
        status: doc.status,
        fileUrl: doc.filePath ? doc.filePath.replace(/\\/g, "/") : "",
      }));

      return res.json({
        success: true,
        documents: formattedDocs,
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
);

// ============================
// Institute Approval (Send to Admin)
// ============================

router.put(
  "/:id/approve-admin",
  protect,
  async (req, res) => {
    try {
      if (req.user.role !== "institute" && req.user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Only institutes can approve documents for admin",
        });
      }

      const document = await Document.findById(req.params.id);

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found",
        });
      }

      document.status = "verified";
      document.isAdminVisible = true;
      await document.save();

      // Log
      await createLog({
        action: "Document Approved for Admin",
        user: req.user.name || req.user.email,
        role: req.user.role,
        target: document.name,
        blockHash: document.hash || "—",
        type: "system",
      });

      return res.json({
        success: true,
        message: "Document approved and sent to admin",
        document,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        success: false,
        message: "Failed to approve document",
      });
    }
  }
);

// ============================
// Institute Rejection
// ============================

router.put(
  "/:id/reject",
  protect,
  async (req, res) => {
    try {
      if (req.user.role !== "institute" && req.user.role !== "admin") {
        return res.status(403).json({ success: false, message: "Unauthorized" });
      }

      const document = await Document.findById(req.params.id);
      if (!document) {
        return res.status(404).json({ success: false, message: "Document not found" });
      }

      document.status = "rejected";
      await document.save();

      await createLog({
        action: "Document Rejected",
        user: req.user.name || req.user.email,
        role: req.user.role,
        target: document.name,
        blockHash: document.hash || "—",
        type: "system",
      });

      return res.json({ success: true, message: "Document rejected" });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
);

// ============================
// Get Single Document
// ============================

router.get(
  "/:id",
  protect,
  async (req, res) => {
    try {
      const document = await Document.findById(req.params.id);

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found",
        });
      }

      // Check ownership or admin/institute access
      if (
        document.ownerId.toString() !== req.user._id.toString() &&
        req.user.role !== "admin" &&
        req.user.role !== "institute"
      ) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized access",
        });
      }

      return res.json(document);
    } catch (error) {
      console.log(error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch document",
      });
    }
  }
);

// ============================
// Delete Document
// ============================

router.delete(
  "/:id",
  protect,
  async (req, res) => {
    try {
      const document =
        await Document.findById(
          req.params.id
        );

      if (!document) {
        return res.status(404).json({
          success: false,
          message:
            "Document not found",
        });
      }

      // Owner check

      if (
        document.ownerId.toString() !==
        req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Unauthorized",
        });
      }

      // Delete file

      if (
        document.filePath &&
        fs.existsSync(
          document.filePath
        )
      ) {
        fs.unlinkSync(
          document.filePath
        );
      }

      // Delete DB record

      await Document.findByIdAndDelete(
        req.params.id
      );

      // Log

      await createLog({
        action:
          "Document Deleted",

        user:
          req.user.name ||
          req.user.email,

        role: req.user.role,

        target:
          document.name,

        blockHash:
          document.hash ||
          "—",

        type: "system",
      });

      return res.status(200).json({
        success: true,

        message:
          "Document deleted successfully",
      });
    } catch (error) {
      console.log(error);

      return res.status(500).json({
        success: false,

        message:
          "Failed to delete document",
      });
    }
  }
);

module.exports = router;