const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const {
  getServices,
  getServiceById,
  createService,
  updateService,
  toggleServiceStatus,
  deleteService,
} = require("../controllers/adminService.controller");

router.get("/", authMiddleware, adminOnly, getServices);
router.post("/", authMiddleware, adminOnly, createService);
router.get("/:id", authMiddleware, adminOnly, getServiceById);
router.patch("/:id/status", authMiddleware, adminOnly, toggleServiceStatus);
router.patch("/:id", authMiddleware, adminOnly, updateService);
router.delete("/:id", authMiddleware, adminOnly, deleteService);

module.exports = router;
