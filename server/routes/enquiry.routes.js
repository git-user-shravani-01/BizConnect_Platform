const express = require("express");

const router = express.Router();

const {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiry,
  deleteEnquiry,
} = require("../controllers/enquiry.controller");

// Test
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Enquiry Route Working",
  });
});

// Create
router.post("/", createEnquiry);

// Get all
router.get("/", getAllEnquiries);

// Get one
router.get("/:id", getEnquiryById);

// Update
router.put("/:id", updateEnquiry);

// Delete
router.delete("/:id", deleteEnquiry);

module.exports = router;
