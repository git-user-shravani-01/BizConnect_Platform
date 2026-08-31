const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

// GET all FAQs
router.get("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    res.json({
      success: true,
      data: [],
      message: "FAQ list loaded successfully",
    });
  } catch (error) {
    console.error("FAQ GET error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load FAQs",
    });
  }
});

// GET single FAQ
router.get("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        id: req.params.id,
      },
    });
  } catch (error) {
    console.error("FAQ GET ONE error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load FAQ",
    });
  }
});

// CREATE FAQ
router.post("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { question, answer, category, order } = req.body;

    if (!question || !answer) {
      return res.status(400).json({
        success: false,
        message: "Question and answer are required",
      });
    }

    res.status(201).json({
      success: true,
      message: "FAQ created successfully",
      data: {
        question,
        answer,
        category: category || "General",
        order: order || 0,
      },
    });
  } catch (error) {
    console.error("FAQ CREATE error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create FAQ",
    });
  }
});

// UPDATE FAQ
router.patch("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    res.json({
      success: true,
      message: "FAQ updated successfully",
      data: {
        id: req.params.id,
        ...req.body,
      },
    });
  } catch (error) {
    console.error("FAQ UPDATE error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update FAQ",
    });
  }
});

// DELETE FAQ
router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    res.json({
      success: true,
      message: "FAQ deleted successfully",
      id: req.params.id,
    });
  } catch (error) {
    console.error("FAQ DELETE error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete FAQ",
    });
  }
});

module.exports = router;
