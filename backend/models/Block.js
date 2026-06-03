const mongoose = require("mongoose");

const blockSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true, unique: true },
    timestamp: { type: Date, required: true },
    data: { type: Object, required: true },
    previousHash: { type: String, required: true },
    hash: { type: String, required: true, unique: true },
    nonce: { type: Number, required: true },
    merkleRoot: { type: String, default: "" },
    ipfsCid: { type: String, default: "" },
    gasUsed: { type: Number, default: 0 },
    miningTime: { type: Number, default: 0 },
    txHash: { type: String, default: "" },
    difficulty: { type: Number, default: 2 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Block", blockSchema);

