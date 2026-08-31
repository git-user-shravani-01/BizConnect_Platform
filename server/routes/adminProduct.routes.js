const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const {
  getProducts,
  getProductById,
  updateProduct,
  toggleProductStatus,
  deleteProduct,
} = require("../controllers/adminProduct.controller");

// ======================================================
// ADMIN PRODUCT ROUTES
// Base URL: /api/admin/products
// ======================================================

// GET ALL PRODUCTS
router.get("/", authMiddleware, adminOnly, getProducts);

// GET SINGLE PRODUCT
router.get("/:id", authMiddleware, adminOnly, getProductById);

// UPDATE PRODUCT
router.patch("/:id", authMiddleware, adminOnly, updateProduct);

// TOGGLE PRODUCT STATUS
router.patch("/:id/status", authMiddleware, adminOnly, toggleProductStatus);

// DELETE PRODUCT
router.delete("/:id", authMiddleware, adminOnly, deleteProduct);

module.exports = router;