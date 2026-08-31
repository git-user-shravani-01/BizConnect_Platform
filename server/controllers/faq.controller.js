const FAQ = require("../models/faq.model");

// GET ALL FAQS
const getFAQs = async (req, res) => {
  try {
    const { category, search } = req.query;

    const filter = {
      isActive: true,
    };

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search && search.trim()) {
      filter.$or = [
        {
          question: {
            $regex: search.trim(),
            $options: "i",
          },
        },
        {
          answer: {
            $regex: search.trim(),
            $options: "i",
          },
        },
      ];
    }

    const faqs = await FAQ.find(filter).sort({
      category: 1,
      order: 1,
      createdAt: 1,
    });

    res.status(200).json({
      success: true,
      count: faqs.length,
      data: faqs,
    });
  } catch (error) {
    console.error("GET FAQ ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load FAQs",
    });
  }
};

// GET FAQ CATEGORIES
const getFAQCategories = async (req, res) => {
  try {
    const categories = await FAQ.distinct("category", {
      isActive: true,
    });

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("GET FAQ CATEGORIES ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load FAQ categories",
    });
  }
};

// GET SINGLE FAQ
const getFAQById = async (req, res) => {
  try {
    const faq = await FAQ.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: "FAQ not found",
      });
    }

    // Increment views
    faq.views += 1;
    await faq.save();

    res.status(200).json({
      success: true,
      data: faq,
    });
  } catch (error) {
    console.error("GET FAQ BY ID ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load FAQ",
    });
  }
};

// CREATE FAQ
const createFAQ = async (req, res) => {
  try {
    const { question, answer, category, order } = req.body;

    if (!question || !answer || !category) {
      return res.status(400).json({
        success: false,
        message: "Question, answer and category are required",
      });
    }

    const faq = await FAQ.create({
      question,
      answer,
      category,
      order: order || 0,
    });

    res.status(201).json({
      success: true,
      message: "FAQ created successfully",
      data: faq,
    });
  } catch (error) {
    console.error("CREATE FAQ ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create FAQ",
    });
  }
};

// UPDATE FAQ
const updateFAQ = async (req, res) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: "FAQ not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "FAQ updated successfully",
      data: faq,
    });
  } catch (error) {
    console.error("UPDATE FAQ ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update FAQ",
    });
  }
};

// DELETE FAQ
const deleteFAQ = async (req, res) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(
      req.params.id,
      {
        isActive: false,
      },
      {
        new: true,
      },
    );

    if (!faq) {
      return res.status(404).json({
        success: false,
        message: "FAQ not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "FAQ deleted successfully",
    });
  } catch (error) {
    console.error("DELETE FAQ ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete FAQ",
    });
  }
};

module.exports = {
  getFAQs,
  getFAQCategories,
  getFAQById,
  createFAQ,
  updateFAQ,
  deleteFAQ,
};
