const express = require("express");

const router = express.Router();

const {
  createBusiness,
  getBusinesses,
  getBusinessById,
  getBusinessBySlug,
  updateBusiness,
  updateBusinessProfile,
  deleteBusiness,
  searchBusinesses,
  getBusinessesByCategory,
  getBusinessesByCity,
  getFeaturedBusinesses,
  getRecentlyUpdatedBusinesses,
} = require("../controllers/business.controller");

const authMiddleware = require("../middleware/auth.middleware");

router.post("/", createBusiness);

router.get("/", getBusinesses);

router.get("/search", searchBusinesses);

router.get("/featured", getFeaturedBusinesses);

router.get("/recent", getRecentlyUpdatedBusinesses);

router.get("/slug/:slug", getBusinessBySlug);

router.get("/category/:category", getBusinessesByCategory);

router.get("/city/:city", getBusinessesByCity);

// Logged-in business profile
router.put("/profile", authMiddleware, updateBusinessProfile);

// Keep this LAST among GET routes
router.get("/:id", getBusinessById);

router.put("/:id", updateBusiness);

router.delete("/:id", deleteBusiness);

module.exports = router;
