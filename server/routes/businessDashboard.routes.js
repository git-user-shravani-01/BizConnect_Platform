const express = require("express");

const router = express.Router();

const {
  getBusinessDashboard,
} = require("../controllers/businessDashboard.controller");

const authMiddleware = require("../middleware/auth.middleware");

router.get("/", authMiddleware, getBusinessDashboard);

module.exports = router;
