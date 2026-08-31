const express = require("express");

const router = express.Router();

const {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
} = require("../controllers/auth.controller");

const authMiddleware = require("../middleware/authMiddleware");

// ======================================
// Register
// ======================================

router.post("/register", register);

// ======================================
// Login
// ======================================

router.post("/login", login);

// ======================================
// Logout
// ======================================

router.post("/logout", authMiddleware, logout);

// ======================================
// Forgot Password
// ======================================

router.post("/forgot-password", forgotPassword);

// ======================================
// Reset Password
// ======================================

router.post("/reset-password", resetPassword);

module.exports = router;
