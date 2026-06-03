const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    // SHA-256 hash of the document
    hash: {
      type: String,
      required: true,
    },
    // Blockchain transaction hash
    blockchainTx: {
      type: String,
      default: "",
    },
    // Contract address where hash is stored
    contractAddress: {
      type: String,
      default: "",
    },
    // Share link properties
    shareId: {
      type: String,
      unique: true,
      sparse: true,
    },
    shareExpiry: {
      type: Date,
    },
    isShared: {
      type: Boolean,
      default: false,
    },
    isAdminVisible: {
      type: Boolean,
      default: false,
    },
    // Access control
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },
    status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    course: {
type: String,
default: "",
},

sharedWith: {
type: mongoose.Schema.Types.ObjectId,
ref: "User",
default: null,
},

sharedAt: {
type: Date,
default: null,
},

securityLevel: {
type: String,
enum: [
"standard",
"secured",
"blockchain_verified",
],
default: "blockchain_verified",
},

lastVerifiedAt: {
type: Date,
default: Date.now,
},
    // IPFS storage (optional)
    ipfsHash: {
      type: String,
      default: "",
    },
    ipfsUrl: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);


module.exports = mongoose.model("Document", documentSchema);

