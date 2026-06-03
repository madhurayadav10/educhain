const express = require("express");
const Student = require("../models/Student");
const { protect, requireRole } = require("../middleware/auth");
const { successResponse, errorResponse } = require("../utils/response");

const router = express.Router();


// @route   GET /api/students
// @desc    Get all students with optional search & filter
router.get("/", protect, requireRole("institute", "admin"), async (req, res) => {
  try {
    const { search, performance } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { rollNo: { $regex: search, $options: "i" } },
      ];
    }

    if (performance) {
      if (performance === "strong") query.marks = { $gte: 85 };
      else if (performance === "average") query.marks = { $gte: 60, $lt: 85 };
      else if (performance === "weak") query.marks = { $lt: 60 };
    }

    const students = await Student.find(query).sort({ createdAt: -1 });
    return successResponse(res, students, "Students fetched successfully");
  } catch (error) {
    return errorResponse(res, error.message || "Failed to fetch students", 500);
  }
});


// @route   POST /api/students
// @desc    Add new student
router.post("/", protect, requireRole("institute", "admin"), async (req, res) => {
  try {
    const { name, rollNo, course } = req.body;
    const marks = Number(req.body.marks ?? 0);

    if (!name || !rollNo || !course) {
      return errorResponse(res, "Missing required fields: name, rollNo, course", 400);
    }
    if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
      return errorResponse(res, "Invalid marks (must be 0-100)", 400);
    }

    // Prevent duplicates by rollNo
    const existing = await Student.findOne({ rollNo: String(rollNo).trim() });
    if (existing) {
      return errorResponse(res, "Student with this rollNo already exists", 409);
    }

    const student = await Student.create({
      name: String(name).trim(),
      rollNo: String(rollNo).trim(),
      course: String(course).trim(),
      marks,
      addedBy: req.user._id,
    });

    return successResponse(res, student, "Student created successfully");
  } catch (error) {
    return errorResponse(res, error.message || "Failed to create student", 500);
  }
});


// @route   PUT /api/students/:id
// @desc    Update student
router.put("/:id", protect, requireRole("institute", "admin"), async (req, res) => {
  try {
    const updates = { ...req.body };

    // basic validation
    if (updates.marks !== undefined) {
      const marks = Number(updates.marks);
      if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
        return errorResponse(res, "Invalid marks (must be 0-100)", 400);
      }
    }


    if (updates.rollNo) updates.rollNo = String(updates.rollNo).trim();
    if (updates.name) updates.name = String(updates.name).trim();
    if (updates.course) updates.course = String(updates.course).trim();

    if (updates.marks !== undefined) {
      const marks = Number(updates.marks);
      if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
        return errorResponse(res, "Invalid marks (must be 0-100)", 400);
      }
      updates.marks = marks;
    }

    // Prevent duplicate rollNo on update
    if (updates.rollNo) {
      const existing = await Student.findOne({ rollNo: updates.rollNo, _id: { $ne: req.params.id } });
      if (existing) {
        return errorResponse(res, "Another student with this rollNo already exists", 409);
      }
    }

    const student = await Student.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!student) return errorResponse(res, "Student not found", 404);

    return successResponse(res, student, "Student updated successfully");
  } catch (error) {
    return errorResponse(res, error.message || "Failed to update student", 500);
  }
});


// @route   DELETE /api/students/:id
// @desc    Delete student
router.delete("/:id", protect, requireRole("institute", "admin"), async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return errorResponse(res, "Student not found", 404);

    return successResponse(res, { id: student._id }, "Student deleted successfully");
  } catch (error) {
    return errorResponse(res, error.message || "Failed to delete student", 500);
  }
});

module.exports = router;


