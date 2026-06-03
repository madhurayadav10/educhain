const express = require("express");

const router = express.Router();

const {
  successResponse,
  errorResponse,
} = require("../utils/response");

const { protect } = require("../middleware/auth");

const Student = require("../models/Student");
const Document = require("../models/Document");

const createLog = require("../utils/createLog");

// ==========================================
// AI Recommendation Engine
// ==========================================

router.post(
  "/recommendations",
  protect,
  async (req, res) => {
    try {
      // ==========================================
      // SAFE INPUTS
      // ==========================================

      const safeSkills = Array.isArray(req.body.skills)
        ? req.body.skills
        : [];

      const safeMarks = Number(req.body.marks || 0);

      const extractedText =
        typeof req.body.extractedText === "string"
          ? req.body.extractedText
          : "";

      // ==========================================
      // FETCH REAL DATA
      // ==========================================

      const student = await Student.findOne({
        ownerId: req.user._id,
      });

      const documents = await Document.find({
        ownerId: req.user._id,
      });

      // ==========================================
      // NO DATA HANDLING
      // ==========================================

      if (!student && documents.length === 0) {
        return errorResponse(
          res,
          "No student or document data found",
          404
        );
      }

      // ==========================================
      // REAL AI ANALYSIS
      // ==========================================

      const recommendations = [];

      // Marks based

      if (safeMarks >= 85) {
        recommendations.push(
          "Eligible for advanced certification programs"
        );

        recommendations.push(
          "Recommended for internship applications"
        );
      }

      if (safeMarks >= 60 && safeMarks < 85) {
        recommendations.push(
          "Focus on improving practical project work"
        );
      }

      if (safeMarks < 60) {
        recommendations.push(
          "Needs academic improvement in core subjects"
        );
      }

      // Skills based

      if (safeSkills.includes("javascript")) {
        recommendations.push(
          "Suitable for MERN stack development"
        );
      }

      if (safeSkills.includes("python")) {
        recommendations.push(
          "Recommended for AI/ML learning path"
        );
      }

      // Text analysis

      if (
        extractedText.toLowerCase().includes("blockchain")
      ) {
        recommendations.push(
          "Strong fit for blockchain certification programs"
        );
      }

      if (
        extractedText.toLowerCase().includes("ai")
      ) {
        recommendations.push(
          "Strong AI domain interest detected"
        );
      }

      // Documents analysis

      if (documents.length >= 5) {
        recommendations.push(
          "Document portfolio appears complete"
        );
      }

      // ==========================================
      // FINAL SAFE RESPONSE
      // ==========================================

      const finalData = {
        totalDocuments: documents.length,
        marks: safeMarks,
        skills: safeSkills,
        recommendations,
      };

      // ==========================================
      // LOG
      // ==========================================

      await createLog({
        action: "AI Recommendation Generated",
        user: req.user.email,
        role: req.user.role,
        target: "AI Engine",
      });

      return successResponse(
        res,
        finalData,
        "AI recommendations generated",
        200,
        {
          recommendations,
        }
      );
    } catch (error) {
      console.log(error);

      return errorResponse(
        res,
        error.message || "AI analysis failed",
        500
      );
    }
  }
);

module.exports = router;