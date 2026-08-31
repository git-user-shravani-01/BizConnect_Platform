const mongoose = require("mongoose");
const Favorite = require("../models/Favorite");
const Business = require("../models/Business");
const Service = require("../models/Service");
const Product = require("../models/Product");

const MODEL_MAP = {
  business: Business,
  service: Service,
  product: Product,
};

const MODEL_NAME_MAP = {
  business: "Business",
  service: "Service",
  product: "Product",
};

// GET /api/favorites
exports.getFavorites = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    const favorites = await Favorite.find({ user: userId })
      .populate("item")
      .sort({ createdAt: -1 });

    const businesses = favorites.filter(
      (favorite) => favorite.itemModel === "Business",
    );
    const services = favorites.filter(
      (favorite) => favorite.itemModel === "Service",
    );
    const products = favorites.filter(
      (favorite) => favorite.itemModel === "Product",
    );

    return res.status(200).json({
      success: true,
      data: {
        all: favorites,
        businesses,
        services,
        products,
      },
      stats: {
        total: favorites.length,
        businesses: businesses.length,
        services: services.length,
        products: products.length,
      },
    });
  } catch (error) {
    console.error("Get Favorites Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch favorites",
      error: error.message,
    });
  }
};

// POST /api/favorites
exports.addFavorite = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { itemId, itemType } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    if (!itemId || !itemType) {
      return res.status(400).json({
        success: false,
        message: "itemId and itemType are required",
      });
    }

    const normalizedType = String(itemType).toLowerCase();

    if (!MODEL_MAP[normalizedType]) {
      return res.status(400).json({
        success: false,
        message: "itemType must be business, service or product",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      });
    }

    const Model = MODEL_MAP[normalizedType];
    const item = await Model.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `${normalizedType} not found`,
      });
    }

    const existing = await Favorite.findOne({
      user: userId,
      item: itemId,
      itemModel: MODEL_NAME_MAP[normalizedType],
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Item already added to favorites",
        data: existing,
      });
    }

    const favorite = await Favorite.create({
      user: userId,
      item: itemId,
      itemModel: MODEL_NAME_MAP[normalizedType],
    });

    const populatedFavorite = await Favorite.findById(favorite._id).populate(
      "item",
    );

    return res.status(201).json({
      success: true,
      message: "Added to favorites successfully",
      data: populatedFavorite,
    });
  } catch (error) {
    console.error("Add Favorite Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add favorite",
      error: error.message,
    });
  }
};

// DELETE /api/favorites/:id
exports.removeFavorite = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid favorite ID",
      });
    }

    const favorite = await Favorite.findOneAndDelete({
      _id: id,
      user: userId,
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: "Favorite not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Removed from favorites successfully",
      data: favorite,
    });
  } catch (error) {
    console.error("Remove Favorite Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove favorite",
      error: error.message,
    });
  }
};
