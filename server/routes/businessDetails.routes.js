const express = require("express");

const router = express.Router();

const {
  getBusinessDetails,
  updateBusinessDetails,
} = require("../controllers/businessDetails.controller");

const authMiddleware = require("../middleware/auth.middleware");

// ==========================================
// GET BUSINESS DETAILS
// ==========================================

router.get("/", authMiddleware, getBusinessDetails);

// ==========================================
// UPDATE BUSINESS DETAILS
// ==========================================

router.put("/", authMiddleware, updateBusinessDetails);

module.exports = router;
