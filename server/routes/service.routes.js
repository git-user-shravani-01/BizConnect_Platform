const express = require("express");

const router = express.Router();

const {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
} = require("../controllers/service.controller");

const authMiddleware = require("../middleware/auth.middleware");

// ==========================================
// BUSINESS SERVICES
// ==========================================

// Get business services
router.get("/", authMiddleware, getServices);

// Create service
router.post("/", authMiddleware, createService);

// Get service by ID
router.get("/:id", authMiddleware, getServiceById);

// Update service
router.put("/:id", authMiddleware, updateService);

// Delete service
router.delete("/:id", authMiddleware, deleteService);

module.exports = router;
