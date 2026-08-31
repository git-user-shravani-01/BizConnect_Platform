const express = require("express");
const router = express.Router();
const { getInsights } = require("../controllers/insights.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.get("/", authMiddleware, getInsights);

module.exports = router;
