const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const {
  createAdminBusiness,
  getAdminBusinesses,
  getAdminBusinessById,
  updateAdminBusiness,
  deleteAdminBusiness,
} = require("../controllers/adminBusiness.controller");

router.get("/", authMiddleware, adminOnly, getAdminBusinesses);
router.post("/", authMiddleware, adminOnly, createAdminBusiness);
router.get("/:id", authMiddleware, adminOnly, getAdminBusinessById);
router.patch("/:id", authMiddleware, adminOnly, updateAdminBusiness);
router.delete("/:id", authMiddleware, adminOnly, deleteAdminBusiness);

module.exports = router;
