const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const {
successResponse,
errorResponse,
} = require("../utils/response");
const createLog = require("../utils/createLog");
// =====================================
// GET STAFF
// =====================================
router.get("/", protect, async (req, res) => {
try {
const staff = await User.find({
role: {
$in: ["admin", "institute", "staff"],
},
}).select("name email role createdAt");
return successResponse(
res,
{
staff,
},
"Staff fetched successfully"
);
} catch (error) {
return errorResponse(
res,
error.message || "Failed to fetch staff",
500
);
}
});
// =====================================
// ADD STAFF
// =====================================
router.post("/", protect, async (req, res) => {
try {
const { name, email, password, role } = req.body;
// VALIDATION
if (!name || !email || !password || !role) {
return errorResponse(
res,
"All fields are required",
400
);
}
const allowedRoles = [
"admin",
"institute",
"staff",
];
if (!allowedRoles.includes(role)) {
return errorResponse(
res,
"Invalid role",
400
);
}
const existingUser = await User.findOne({
email,
});
if (existingUser) {
return errorResponse(
res,
"Email already exists",
400
);
}
const user = await User.create({
name,
email,
password,
role,
});
await createLog({
action: "Staff Added",
user: req.user.name || req.user.email,
role: req.user.role,
target: email,
blockHash: "—",
});
return successResponse(
res,
{
user,
},
"Staff added successfully"
);
} catch (error) {
return errorResponse(
res,
error.message || "Failed to add staff",
500
);
}
});
// =====================================
// DELETE STAFF
// =====================================
router.delete("/:id", protect, async (req, res) => {
try {
const user = await User.findById(req.params.id);
if (!user) {
return errorResponse(
res,
"Staff not found",
404
);
}
await User.findByIdAndDelete(req.params.id);
await createLog({
action: "Staff Deleted",
user: req.user.name || req.user.email,
role: req.user.role,
target: user.email,
blockHash: "—",
});
return successResponse(
res,
{},
"Staff deleted successfully"
);
} catch (error) {
return errorResponse(
res,
error.message || "Failed to delete staff",
500
);
}
});
module.exports = router;
