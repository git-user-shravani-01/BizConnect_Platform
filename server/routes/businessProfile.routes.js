const express = require("express");

const router = express.Router();

const {
  getBusinessProfile,
  updateBusinessProfile,
} = require("../controllers/businessProfile.controller");

const authMiddleware = require("../middleware/auth.middleware");

// GET logged-in business profile
router.get("/", authMiddleware, getBusinessProfile);

// UPDATE logged-in business profile
router.put("/", authMiddleware, updateBusinessProfile);

module.exports = router;
