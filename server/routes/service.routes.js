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
// PUBLIC SERVICE ROUTES
// ==========================================

// Get all services
// Public because homepage/service detail pages need this.
router.get("/", getServices);

// Get one service by MongoDB ID OR slug OR service name
// IMPORTANT: NO auth middleware here.
// The service detail page is public.
router.get("/:id", getServiceById);

// ==========================================
// BUSINESS SERVICE ROUTES
// ==========================================

// Create service
router.post("/", authMiddleware, createService);

// Update service
router.put("/:id", authMiddleware, updateService);

// Delete service
router.delete("/:id", authMiddleware, deleteService);

module.exports = router;
