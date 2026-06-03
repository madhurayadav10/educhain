const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    course: { type: String, required: true },
    institute: { type: String, required: true },
    filePath: { type: String, default: "" },
    ipfsHash: { type: String, default: "" },
    ipfsUrl: { type: String, default: "" },
    status: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
    shared: { type: Boolean, default: false },
    blockHash: { type: String, default: "" },
    txHash: { type: String, default: "" },
    metadataCid: { type: String, default: "" },
    aiScore: { type: Number, default: null },
    aiCategory: { type: String, enum: ["Strong", "Average", "Weak", ""], default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Certificate", certificateSchema);

