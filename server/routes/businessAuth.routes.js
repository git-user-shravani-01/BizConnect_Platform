const express = require("express");

const router = express.Router();

const {
  registerBusiness,
  loginBusiness,
  logoutBusiness,
  forgotPasswordBusiness,
  resetPasswordBusiness,
} = require("../controllers/businessAuth.controller");

const upload = require("../middleware/upload");
const authMiddleware = require("../middleware/authMiddleware");

// ======================================
// Business Registration
// ======================================

router.post(
  "/register",
  upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "banner", maxCount: 1 },
  ]),
  registerBusiness,
);

// ======================================
// Business Login
// ======================================

router.post("/login", loginBusiness);

// ======================================
// Business Logout
// ======================================

router.post("/logout", authMiddleware, logoutBusiness);

// ======================================
// Forgot Password
// ======================================

router.post("/forgot-password", forgotPasswordBusiness);

// ======================================
// Reset Password
// ======================================

router.post("/reset-password", resetPasswordBusiness);

module.exports = router;
