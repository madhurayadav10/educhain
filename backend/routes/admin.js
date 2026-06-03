const express = require("express");

const router = express.Router();

const Student = require("../models/Student");
const Document = require("../models/Document");
const User = require("../models/User");
const Log = require("../models/Log");

/*
==================================================
ADMIN DASHBOARD STATS
==================================================
*/

router.get("/stats", async (req, res) => {
  try {
    /*
    ==========================================
    TOTAL STUDENTS
    ==========================================
    */

    const totalStudents =
      await Student.countDocuments();

    /*
    ==========================================
    VERIFIED DOCUMENTS
    ==========================================
    */

    const verifiedCertificates =
      await Document.countDocuments({
        status: "verified",
      });

    /*
    ==========================================
    PENDING DOCUMENTS
    ==========================================
    */

    const pendingDocuments =
      await Document.countDocuments({
        status: "pending",
      });

    /*
    ==========================================
    TOTAL STAFF
    ==========================================
    */

    const totalStaff =
      await User.countDocuments({
        role: {
          $in: [
            "admin",
            "staff",
            "institute",
          ],
        },
      });

    /*
    ==========================================
    TOTAL BLOCKCHAIN RECORDS
    ==========================================
    */

    const blockchainLogs =
      await Log.countDocuments({
        type: "blockchain",
      });

    /*
    ==========================================
    RECENT LOGS
    ==========================================
    */

    const recentLogs = await Log.find()
      .sort({
        createdAt: -1,
      })
      .limit(10);

    /*
    ==========================================
    RECENT STUDENTS
    ==========================================
    */

    const recentStudents =
      await Student.find()
        .sort({
          createdAt: -1,
        })
        .limit(5);

    /*
    ==========================================
    RECENT STAFF
    ==========================================
    */

    const recentStaff = await User.find({
      role: {
        $in: [
          "admin",
          "staff",
          "institute",
        ],
      },
    })
      .sort({
        createdAt: -1,
      })
      .limit(5);

    /*
    ==========================================
    RECENT SHARED DOCUMENTS
    ==========================================
    */

    const sharedDocuments = await Document.find({ 
      isShared: true,
      isAdminVisible: true 
    })
      .populate("ownerId", "name email")
      .sort({ updatedAt: -1 })
      .limit(5);

    /*
    ==========================================
    RESPONSE
    ==========================================
    */

    return res.status(200).json({
      success: true,

      data: {
        totalStudents,
        verifiedCertificates,
        pendingDocuments,
        totalStaff,
        blockchainLogs,
        recentLogs,
        recentStudents,
        recentStaff,
        sharedDocuments,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to fetch admin stats",
    });
  }
});

module.exports = router;