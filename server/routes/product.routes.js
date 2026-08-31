const express = require("express");

const router = express.Router();

const {
  createProduct,
  getProducts,
  getBusinessProducts,
  getProductById,
  getProductBySlug,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");

const authMiddleware = require("../middleware/auth.middleware");

// ==========================================
// BUSINESS DASHBOARD PRODUCTS
// ==========================================

// Get logged-in business products
router.get("/business", authMiddleware, getBusinessProducts);

// Create product for logged-in business
router.post("/", authMiddleware, createProduct);

// Update product
router.put("/:id", authMiddleware, updateProduct);

// Delete product
router.delete("/:id", authMiddleware, deleteProduct);

// ==========================================
// PUBLIC PRODUCT ROUTES
// ==========================================

// Get all products
router.get("/", getProducts);

// Get product by slug
router.get("/slug/:slug", getProductBySlug);

// Get product by ID
router.get("/:id", getProductById);

module.exports = router;
