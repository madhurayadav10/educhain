require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

// Static uploads
app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

// =======================================
// REMOVE DUPLICATE HASH RESTRICTION
// =======================================

mongoose.connection.once(
  "open",
  async () => {

    try {

      const collection =
        mongoose.connection.db.collection(
          "documents"
        );

      const indexes =
        await collection.indexes();

      const hashIndex =
        indexes.find(
          (i) =>
            i.name === "hash_1"
        );

      if (hashIndex) {

        await collection.dropIndex(
          "hash_1"
        );

        console.log(
          "✅ Duplicate hash restriction removed"
        );

      }

    } catch (error) {

      console.log(
        "Index removal skipped:",
        error.message
      );

    }

  }
);

// Routes
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EduChain AI Backend is running",
    version: "1.0.0",
    status: "healthy",
  });
});

app.use(
  "/api/auth",
  require("./routes/auth")
);

app.use(
  "/api/documents",
  require("./routes/documents")
);

app.use(
  "/api/share",
  require("./routes/share")
);

app.use(
  "/api/students",
  require("./routes/students")
);

app.use(
  "/api/certificates",
  require("./routes/certificates")
);

app.use(
  "/api/blockchain",
  require("./routes/blockchain")
);

app.use(
  "/api/analytics",
  require("./routes/analytics")
);

app.use(
  "/api/admin",
  require("./routes/admin")
);

app.use(
  "/api/ai",
  require("./routes/ai")
);

// Health check
app.get(
  "/api/health",
  (req, res) => {

    const {
      USE_MOCK,
    } = require(
      "./services/ipfsService"
    );

    res.json({

      status: "OK",

      message:
        "EduChain API is running",

      integrations: {

        blockchain:
          "SHA-256 PoW with Merkle trees",

        ipfs: USE_MOCK
          ? "Mock (Pinata not configured)"
          : "Pinata",

        ai:
          "OCR + Document Analysis + Student Recommendations",

        merkleTree:
          "SHA-256 Merkle Root generation & verification",

        contract:
          "Simulated smart contract (ethers.js)",

      },

    });

  }
);

// Error handler
app.use(
  (err, req, res, next) => {

    console.error(err.stack);

    res.status(500).json({

      message:
        err.message ||
        "Internal Server Error",

    });

  }
);

// =======================================
// START SERVER
// =======================================

const startServer = async () => {

  await connectDB();

  const PORT =
    process.env.PORT || 5000;

  app.listen(PORT, () => {

    console.log(
      `🚀 EduChain Server running on port ${PORT}`
    );

    console.log(
      `Health check: http://localhost:${PORT}/api/health`
    );

  });

};

startServer();