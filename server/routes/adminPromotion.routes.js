const express = require("express");

const {
  getAdminPromotions,
  createAdminPromotion,
  updateAdminPromotion,
  deleteAdminPromotion,
} = require("../controllers/adminPromotion.controller");

const router = express.Router();

router.get("/", getAdminPromotions);
router.post("/", createAdminPromotion);
router.put("/:id", updateAdminPromotion);
router.delete("/:id", deleteAdminPromotion);

module.exports = router;
