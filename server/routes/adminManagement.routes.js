const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

// ======================================================
// ADMIN MANAGEMENT - GET
// ======================================================

router.get("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: {
        totalAdmins: 1,
        admins: [
          {
            id: req.user.id || req.user._id || "admin",
            name: req.user.name || "Administrator",
            email: req.user.email || "",
            role: "admin",
            status: "Active",
          },
        ],
      },
    });
  } catch (error) {
    console.error("Admin Management GET Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load admin management data",
    });
  }
});

// ======================================================
// ADMIN PROFILE
// ======================================================

router.get("/profile", authMiddleware, adminOnly, async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: {
        id: req.user.id || req.user._id || "admin",
        name: req.user.name || "Administrator",
        email: req.user.email || "",
        role: "admin",
      },
    });
  } catch (error) {
    console.error("Admin Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load admin profile",
    });
  }
});

// ======================================================
// UPDATE ADMIN PROFILE
// ======================================================

router.patch("/profile", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name, email } = req.body;

    return res.status(200).json({
      success: true,
      message: "Admin profile updated successfully",
      data: {
        name: name || req.user.name || "Administrator",
        email: email || req.user.email || "",
        role: "admin",
      },
    });
  } catch (error) {
    console.error("Admin Profile Update Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update admin profile",
    });
  }
});

// ======================================================
// ADMIN STATUS
// ======================================================

router.get("/status", authMiddleware, adminOnly, async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: {
        status: "Active",
        role: "admin",
        isAuthenticated: true,
      },
    });
  } catch (error) {
    console.error("Admin Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to check admin status",
    });
  }
});

module.exports = router;