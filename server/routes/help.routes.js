const express = require("express");
const router = express.Router();

const helpController = require("../controllers/help.controller");

// Public Help Center APIs
router.get("/", helpController.getHelpCenter);
router.get("/categories", helpController.getCategories);
router.get("/articles", helpController.getArticles);
router.get("/articles/:id", helpController.getArticle);
router.get("/search", helpController.searchArticles);

// Feedback/contact accept an optional auth token.
// The controller safely works without req.user as well.
router.post("/feedback", helpController.submitFeedback);
router.post("/contact", helpController.submitContact);

module.exports = router;
