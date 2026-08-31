const express = require("express");

const router = express.Router();

const {
  getGallery,
  createGalleryPhoto,
  updateGalleryPhoto,
  deleteGalleryPhoto,
  deleteMultipleGalleryPhotos,
} = require("../controllers/gallery.controller");

const authMiddleware = require("../middleware/auth.middleware");

// ==========================================
// BUSINESS GALLERY
// ==========================================

// Get business gallery
router.get("/", authMiddleware, getGallery);

// Create gallery photo
router.post("/", authMiddleware, createGalleryPhoto);

// Update gallery photo
router.put("/:id", authMiddleware, updateGalleryPhoto);

// Delete one gallery photo
router.delete("/:id", authMiddleware, deleteGalleryPhoto);

// Delete multiple gallery photos
router.delete("/", authMiddleware, deleteMultipleGalleryPhotos);

module.exports = router;
