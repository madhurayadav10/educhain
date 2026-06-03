const express = require("express");
const fs = require("fs");
const crypto = require("crypto");

const router = express.Router();

const Document = require("../models/Document");

const upload = require("../middleware/upload");
const { protect } = require("../middleware/auth");

const {
  successResponse,
  errorResponse,
} = require("../utils/response");

const createLog = require("../utils/createLog");

const generateHash = (filePath) => {
  const fileBuffer = fs.readFileSync(filePath);

  return crypto
    .createHash("sha256")
    .update(fileBuffer)
    .digest("hex");
};

router.post(
  "/upload",
  protect,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.user) {
        return errorResponse(
          res,
          "Unauthorized",
          401
        );
      }

      if (!req.file) {
        return errorResponse(
          res,
          "No file uploaded",
          400
        );
      }

      const { name, description = "", course = "" } =
        req.body;

      if (!name) {
        return errorResponse(
          res,
          "Document name required",
          400
        );
      }

      if (!fs.existsSync(req.file.path)) {
        return errorResponse(
          res,
          "Uploaded file missing",
          400
        );
      }

      const hash = generateHash(req.file.path);

      const document = await Document.create({
        ownerId: req.user._id,
        name,
        description,
        course,
        filePath: req.file.path,
        originalName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        hash,
        status: "pending",
      });

      await createLog({
        action: "Document Uploaded",
        user: req.user.email,
        role: req.user.role,
        target: name,
        blockHash: hash,
      });

      return successResponse(
        res,
        document,
        "Document uploaded successfully",
        201,
        {
          document,
        }
      );
    } catch (error) {
      console.log(error);

      return errorResponse(
        res,
        error.message || "Upload failed",
        500
      );
    }
  }
);

router.get("/", protect, async (req, res) => {
  try {
    const documents = await Document.find({
      ownerId: req.user._id,
    }).sort({
      createdAt: -1,
    });

    return successResponse(
      res,
      documents,
      "Documents fetched",
      200,
      {
        documents,
      }
    );
  } catch (error) {
    console.log(error);

    return errorResponse(
      res,
      "Failed to fetch documents",
      500
    );
  }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    const document = await Document.findById(
      req.params.id
    );

    if (!document) {
      return errorResponse(
        res,
        "Document not found",
        404
      );
    }

    if (
      document.ownerId.toString() !==
      req.user._id.toString()
    ) {
      return errorResponse(
        res,
        "Unauthorized",
        401
      );
    }

    if (
      document.filePath &&
      fs.existsSync(document.filePath)
    ) {
      fs.unlinkSync(document.filePath);
    }

    await document.deleteOne();

    await createLog({
      action: "Document Deleted",
      user: req.user.email,
      role: req.user.role,
      target: document.name,
      blockHash: document.hash,
    });

    return successResponse(
      res,
      null,
      "Document deleted successfully"
    );
  } catch (error) {
    console.log(error);

    return errorResponse(
      res,
      "Delete failed",
      500
    );
  }
});

module.exports = router;