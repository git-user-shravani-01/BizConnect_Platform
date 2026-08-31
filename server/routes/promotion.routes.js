const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  getPackages,
  createPromotion,
  getPromotions,
} = require("../controllers/promotion.controller");

router.get("/packages", getPackages);
router.get("/", authMiddleware, getPromotions);
router.post("/", authMiddleware, createPromotion);

module.exports = router;
