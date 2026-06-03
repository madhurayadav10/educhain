const mongoose = require("mongoose");

const logSchema =
  new mongoose.Schema(
    {
      action: {
        type: String,
        required: true,
        trim: true,
      },

      user: {
        type: String,
        default: "System",
      },

      role: {
        type: String,
        default: "system",
      },

      target: {
        type: String,
        default: "",
      },

      hash: {
        type: String,
        default: "",
      },

      type: {
        type: String,
        enum: [
          "system",
          "blockchain",
        ],
        default: "system",
      },
    },
    {
      timestamps: true,
    }
  );

module.exports = mongoose.model(
  "Log",
  logSchema
);