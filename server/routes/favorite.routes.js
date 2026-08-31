const express = require("express");

const router = express.Router();

const {
  getFavorites,
  addFavorite,
  removeFavorite,
} = require("../controllers/favorite.controller");

const authMiddleware = require("../middleware/auth.middleware");

// GET MY FAVORITES
router.get("/", authMiddleware, getFavorites);

// ADD FAVORITE
router.post("/", authMiddleware, addFavorite);

// REMOVE FAVORITE
router.delete("/:id", authMiddleware, removeFavorite);

module.exports = router;
