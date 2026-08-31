const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

// Change this path ONLY if your User model has a different filename.
const User = require("../models/User");

// ======================================================
// GET ALL USERS
// GET /api/admin/users
// ======================================================

router.get("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    const formattedUsers = users.map((user) => ({
      id: user._id,
      fullName: user.fullName || user.name || "Unknown User",
      email: user.email || "",
      mobile: user.mobile || user.phone || "",
      role: user.role || "customer",
      status: user.isActive === false ? "Inactive" : "Active",
      isActive: user.isActive !== false,
      createdAt: user.createdAt || null,
      profileImage: user.profileImage || "",
    }));

    return res.status(200).json({
      success: true,
      count: formattedUsers.length,
      data: formattedUsers,
    });
  } catch (error) {
    console.error("Admin Users GET Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load users",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// ======================================================
// GET SINGLE USER
// GET /api/admin/users/:id
// ======================================================

router.get("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password").lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: user._id,
        fullName: user.fullName || user.name || "Unknown User",
        email: user.email || "",
        mobile: user.mobile || user.phone || "",
        role: user.role || "customer",
        status: user.isActive === false ? "Inactive" : "Active",
        isActive: user.isActive !== false,
        createdAt: user.createdAt || null,
        profileImage: user.profileImage || "",
      },
    });
  } catch (error) {
    console.error("Admin User GET Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load user",
    });
  }
});

// ======================================================
// TOGGLE USER STATUS
// PATCH /api/admin/users/:id/status
// ======================================================

router.patch("/:id/status", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      {
        new: true,
        runValidators: true,
      },
    )
      .select("-password")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `User ${isActive ? "activated" : "deactivated"} successfully`,
      data: {
        id: user._id,
        fullName: user.fullName || user.name || "Unknown User",
        email: user.email || "",
        mobile: user.mobile || user.phone || "",
        role: user.role || "customer",
        status: user.isActive === false ? "Inactive" : "Active",
        isActive: user.isActive !== false,
        createdAt: user.createdAt || null,
        profileImage: user.profileImage || "",
      },
    });
  } catch (error) {
    console.error("Admin User Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user status",
    });
  }
});

// ======================================================
// DELETE USER
// DELETE /api/admin/users/:id
// ======================================================

router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent deleting an admin account through User Management.
    if (String(user.role).toLowerCase() === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin users cannot be deleted from User Management",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
      id: req.params.id,
    });
  } catch (error) {
    console.error("Admin User Delete Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
});

module.exports = router;
