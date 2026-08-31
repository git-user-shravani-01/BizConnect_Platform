const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const {
  getEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
} = require("../controllers/adminEnquiry.controller");

router.get("/", authMiddleware, adminOnly, getEnquiries);
router.get("/:id", authMiddleware, adminOnly, getEnquiryById);
router.patch("/:id", authMiddleware, adminOnly, updateEnquiry);
router.delete("/:id", authMiddleware, adminOnly, deleteEnquiry);

module.exports = router;
