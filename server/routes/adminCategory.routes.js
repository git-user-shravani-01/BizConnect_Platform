const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const {
  getCategories,
  getCategoryById,
  createCategory,
  createSubcategory,
  updateCategory,
  updateSubcategory,
  toggleCategoryStatus,
  toggleSubcategoryStatus,
  deleteCategory,
  deleteSubcategory,
} = require("../controllers/adminCategory.controller");

router.use(authMiddleware, adminOnly);

router.get("/", getCategories);
router.post("/", createCategory);
router.post("/subcategories", createSubcategory);
router.get("/:id", getCategoryById);
router.patch("/:id", updateCategory);
router.patch("/:id/status", toggleCategoryStatus);
router.delete("/:id", deleteCategory);
router.patch("/subcategories/:id", updateSubcategory);
router.patch("/subcategories/:id/status", toggleSubcategoryStatus);
router.delete("/subcategories/:id", deleteSubcategory);

module.exports = router;
