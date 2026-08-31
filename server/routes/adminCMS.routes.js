const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const {
  getPages,
  getPageById,
  createPage,
  updatePage,
  toggleStatus,
  duplicatePage,
  deletePage,
} = require("../controllers/adminCMS.controller");

router.use(authMiddleware, adminOnly);

router.get("/pages", getPages);
router.post("/pages", createPage);
router.get("/pages/:id", getPageById);
router.patch("/pages/:id", updatePage);
router.patch("/pages/:id/status", toggleStatus);
router.post("/pages/:id/duplicate", duplicatePage);
router.delete("/pages/:id", deletePage);

module.exports = router;
