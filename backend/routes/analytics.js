const express = require("express");
const Student = require("../models/Student");
const Certificate = require("../models/Certificate");
const { protect } = require("../middleware/auth");
const { analyzePerformance } = require("../services/aiService");

const router = express.Router();

// @route   GET /api/analytics/performance
// @desc    Get AI performance analysis with predictions
router.get("/performance", protect, async (req, res) => {
  try {
    const { studentId } = req.query;
    let student;
    if (studentId) {
      student = await Student.findById(studentId);
    } else {
      student = await Student.findOne({ addedBy: req.user._id });
    }

    // If no student record exists yet, we still provide analytics,
    // but we prefer using any existing certificate-level AI scores.
    // Only if we have zero usable data, we fall back to demo values.
    if (!student) {
      const certs = await Certificate.find({
        $or: [
          { studentId: req.user._id },
          { studentId: req.user._id.toString?.() },
        ],
      }).lean();

      const subjectsFromCerts = (certs || [])
        .filter((c) => typeof c.aiScore === "number" && c.aiScore !== null)
        .map((c) => ({ name: c.name, marks: c.aiScore }));

      if (subjectsFromCerts.length > 0) {
        const analysis = analyzePerformance(subjectsFromCerts, []);
        return res.json({ success: true, ...analysis, demo: false });
      }

      const mockSubjects = [
        { name: "Math", marks: 85 },
        { name: "Physics", marks: 72 },
        { name: "Chemistry", marks: 78 },
        { name: "CS", marks: 92 },
        { name: "English", marks: 68 },
      ];
      const mockTrend = [
        { semester: "Sem 1", score: 72 },
        { semester: "Sem 2", score: 76 },
        { semester: "Sem 3", score: 74 },
        { semester: "Sem 4", score: 82 },
        { semester: "Sem 5", score: 88 },
      ];

      const analysis = analyzePerformance(mockSubjects, mockTrend);
      return res.json({ success: true, ...analysis, demo: true });
    }


    // Build subjects array from student data
    // In a full system, each student would have multiple subject records
    const subjects = [{ name: student.course, marks: student.marks }];

    // Try to find certificate-based subjects for richer data
    const certs = await Certificate.find({ studentId: student.addedBy || student._id }).lean();
    if (certs.length > 1) {
      certs.forEach((cert) => {
        if (cert.aiScore) {
          subjects.push({ name: cert.name, marks: cert.aiScore });
        }
      });
    }

    // Generate trend from timestamps if available
    const trend = [
      { semester: "Current", score: student.marks },
    ];

    const analysis = analyzePerformance(subjects, trend);
    res.json({ success: true, ...analysis });
  } catch (error) {
    console.error("Performance error:", error);
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/analytics/recommendations
// @desc    Get AI recommendations with confidence scores
router.get("/recommendations", protect, async (req, res) => {
  try {
    const { studentId } = req.query;
    let student;
    if (studentId) {
      student = await Student.findById(studentId);
    } else {
      student = await Student.findOne({ addedBy: req.user._id });
    }

    const marks = student ? student.marks : 79;
    const subjects = student ? [{ name: student.course, marks }] : [
      { name: "Math", marks: 85 },
      { name: "Physics", marks: 72 },
      { name: "Chemistry", marks: 78 },
      { name: "CS", marks: 92 },
      { name: "English", marks: 68 },
    ];
    const trend = [
      { semester: "Sem 1", score: 72 },
      { semester: "Sem 2", score: 76 },
      { semester: "Sem 3", score: 74 },
      { semester: "Sem 4", score: 82 },
      { semester: "Sem 5", score: 88 },
    ];

    const analysis = analyzePerformance(subjects, trend);
    res.json({
      success: true,
      category: analysis.category,
      overall: analysis.overall,
      prediction: analysis.prediction,
      courses: analysis.recommendations.courses,
      studyTips: analysis.recommendations.studyTips,
      improvementPlan: analysis.recommendations.improvementPlan,
    });
  } catch (error) {
    console.error("Recommendations error:", error);
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/analytics/institute
// @desc    Get institute-wide analytics with AI insights
router.get("/institute", protect, async (req, res) => {
  try {
    const students = await Student.find().lean();
    const total = students.length;
    const avgMarks = total > 0 ? (students.reduce((a, s) => a + s.marks, 0) / total).toFixed(1) : 0;
    const strong = students.filter((s) => s.marks >= 85).length;
    const average = students.filter((s) => s.marks >= 60 && s.marks < 85).length;
    const weak = students.filter((s) => s.marks < 60).length;

    // AI insight generation
    let insight = "";
    if (weak > average && weak > strong) {
      insight = "Majority of students are in the Weak category. Institute should focus on remedial classes.";
    } else if (strong > average && strong > weak) {
      insight = "Majority of students are performing well. Consider introducing advanced courses.";
    } else {
      insight = "Student performance is balanced across categories. Maintain current teaching standards.";
    }

    res.json({
      success: true,
      total,
      averageMarks: avgMarks,
      topPerformer: total > 0 ? students.reduce((p, c) => (p.marks > c.marks ? p : c)).name : "—",
      distribution: [
        { name: "Strong", value: strong },
        { name: "Average", value: average },
        { name: "Weak", value: weak },
      ],
      marksData: students.map((s) => ({ name: s.name, marks: s.marks })),
      aiInsight: insight,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

