const HelpCategory = require("../models/HelpCategory");
const HelpArticle = require("../models/HelpArticle");
const HelpFeedback = require("../models/HelpFeedback");
const HelpContact = require("../models/HelpContact");

const DEFAULT_CATEGORIES = [
  {
    key: "getting-started",
    title: "Getting Started",
    description: "New to BizConnect? Learn the basics and get started quickly.",
    articleCount: 10,
    icon: "user",
    color: "green",
    sortOrder: 1,
  },
  {
    key: "search-discover",
    title: "Search & Discover",
    description: "Find businesses, services, products and more.",
    articleCount: 12,
    icon: "search",
    color: "blue",
    sortOrder: 2,
  },
  {
    key: "enquiries-messages",
    title: "Enquiries & Messages",
    description: "Send enquiries, chat with businesses and manage replies.",
    articleCount: 11,
    icon: "message-square",
    color: "purple",
    sortOrder: 3,
  },
  {
    key: "reviews-favourites",
    title: "Reviews & Favourites",
    description: "Write reviews, manage favourites and ratings.",
    articleCount: 8,
    icon: "star",
    color: "orange",
    sortOrder: 4,
  },
  {
    key: "account-settings",
    title: "Account & Settings",
    description: "Manage your profile, settings, privacy and security.",
    articleCount: 14,
    icon: "shield-check",
    color: "teal",
    sortOrder: 5,
  },
  {
    key: "notifications",
    title: "Notifications",
    description: "Manage your notification preferences.",
    articleCount: 6,
    icon: "bell",
    color: "red",
    sortOrder: 6,
  },
];

const DEFAULT_ARTICLES = [
  {
    title: "How to create an account on BizConnect India?",
    description: "Step-by-step guide to sign up and create your account.",
    category: "Getting Started",
    readTime: 2,
    tags: ["account", "signup", "register"],
    sortOrder: 1,
  },
  {
    title: "How to search for businesses and services?",
    description: "Learn different ways to find what you need on BizConnect.",
    category: "Search & Discover",
    readTime: 3,
    tags: ["search", "business", "services"],
    sortOrder: 2,
  },
  {
    title: "How to send an enquiry to a business?",
    description: "Send enquiries and get quick responses from businesses.",
    category: "Enquiries & Messages",
    readTime: 2,
    tags: ["enquiry", "message", "business"],
    sortOrder: 3,
  },
  {
    title: "How to write a review?",
    description: "Share your experience and help others make better choices.",
    category: "Reviews & Favourites",
    readTime: 2,
    tags: ["review", "rating", "favourite"],
    sortOrder: 4,
  },
  {
    title: "How to update your profile information?",
    description: "Keep your profile information up to date and secure.",
    category: "Account & Settings",
    readTime: 3,
    tags: ["profile", "settings", "account"],
    sortOrder: 5,
  },
  {
    title: "How to manage notification preferences?",
    description:
      "Choose which notifications you want to receive from BizConnect.",
    category: "Notifications",
    readTime: 2,
    tags: ["notifications", "alerts"],
    sortOrder: 6,
  },
];

const QUICK_LINKS = [
  "Getting Started Guide",
  "How It Works",
  "BizConnect Policies",
  "Community Guidelines",
  "Safety & Privacy",
  "Report a Problem",
];

function getUserId(req) {
  return req.user?.id || req.user?._id || req.user?.userId || null;
}

async function ensureHelpData() {
  const categoryCount = await HelpCategory.countDocuments();
  if (categoryCount === 0) {
    await HelpCategory.insertMany(DEFAULT_CATEGORIES);
  }

  const articleCount = await HelpArticle.countDocuments();
  if (articleCount === 0) {
    await HelpArticle.insertMany(DEFAULT_ARTICLES);
  }
}

exports.getHelpCenter = async (req, res) => {
  try {
    await ensureHelpData();

    const [categories, articles] = await Promise.all([
      HelpCategory.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
      HelpArticle.find({ isPublished: true, isPopular: true })
        .sort({ sortOrder: 1 })
        .limit(10)
        .lean(),
    ]);

    res.json({
      success: true,
      data: {
        categories,
        articles,
        quickLinks: QUICK_LINKS,
      },
    });
  } catch (error) {
    console.error("Help Center error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load Help Center",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

exports.getCategories = async (req, res) => {
  try {
    await ensureHelpData();
    const categories = await HelpCategory.find({ isActive: true })
      .sort({ sortOrder: 1 })
      .lean();

    res.json({ success: true, data: { categories } });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Unable to load help categories" });
  }
};

exports.getArticles = async (req, res) => {
  try {
    await ensureHelpData();

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const filter = { isPublished: true };
    if (req.query.category) filter.category = req.query.category;

    const [articles, total] = await Promise.all([
      HelpArticle.find(filter)
        .sort({ sortOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      HelpArticle.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        articles,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Unable to load help articles" });
  }
};

exports.getArticle = async (req, res) => {
  try {
    const article = await HelpArticle.findOne({
      _id: req.params.id,
      isPublished: true,
    }).lean();

    if (!article) {
      return res
        .status(404)
        .json({ success: false, message: "Help article not found" });
    }

    res.json({ success: true, data: { article } });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Unable to load help article" });
  }
};

exports.searchArticles = async (req, res) => {
  try {
    await ensureHelpData();

    const q = String(req.query.q || "").trim();

    if (!q) {
      return res.json({ success: true, data: { articles: [] } });
    }

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

    const articles = await HelpArticle.find({
      isPublished: true,
      $or: [
        { title: regex },
        { description: regex },
        { content: regex },
        { tags: regex },
        { category: regex },
      ],
    })
      .sort({ sortOrder: 1 })
      .limit(20)
      .lean();

    res.json({
      success: true,
      data: { articles, query: q },
    });
  } catch (error) {
    console.error("Help search error:", error);
    res
      .status(500)
      .json({ success: false, message: "Unable to search help articles" });
  }
};

exports.submitFeedback = async (req, res) => {
  try {
    if (typeof req.body?.helpful !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "helpful must be a boolean",
      });
    }

    const feedback = await HelpFeedback.create({
      user: getUserId(req),
      helpful: req.body.helpful,
      page: req.body.page || "help-center",
      articleId: req.body.articleId || null,
    });

    res.status(201).json({
      success: true,
      message: "Thank you for your feedback",
      data: { id: feedback._id },
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Unable to save feedback" });
  }
};

exports.submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email, subject and message are required",
      });
    }

    const contact = await HelpContact.create({
      user: getUserId(req),
      name,
      email,
      subject,
      message,
    });

    res.status(201).json({
      success: true,
      message: "Support request submitted successfully",
      data: { id: contact._id },
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Unable to submit support request" });
  }
};
