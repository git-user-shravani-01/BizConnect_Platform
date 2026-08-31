const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    // ==========================================
    // BASIC PRODUCT INFORMATION
    // ==========================================

    productName: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    brand: {
      type: String,
      default: "",
    },

    sku: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    // ==========================================
    // IMAGES
    // ==========================================

    images: [
      {
        type: String,
      },
    ],

    // ==========================================
    // PRICING
    // ==========================================

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    originalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ==========================================
    // INVENTORY
    // ==========================================

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    availability: {
      type: String,
      enum: ["In Stock", "Out of Stock", "Limited Stock"],
      default: "In Stock",
    },

    // ==========================================
    // PRODUCT METADATA
    // ==========================================

    deliveryTime: {
      type: String,
      default: "2-4 Days",
    },

    warranty: {
      type: String,
      default: "No Warranty",
    },

    returnPolicy: {
      type: String,
      default: "7 Days Return",
    },

    rating: {
      type: Number,
      default: 0,
    },

    reviews: {
      type: Number,
      default: 0,
    },

    // ==========================================
    // DASHBOARD FLAGS
    // ==========================================

    featured: {
      type: Boolean,
      default: false,
    },

    bestSeller: {
      type: Boolean,
      default: false,
    },

    newArrival: {
      type: Boolean,
      default: false,
    },

    status: {
      type: Boolean,
      default: true,
    },

    // ==========================================
    // DASHBOARD ANALYTICS
    // ==========================================

    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ==========================================
    // OFFERS
    // ==========================================

    featuredOffer: {
      type: String,
      default: "",
    },

    highlights: {
      type: [String],
      default: [],
    },

    specifications: {
      type: Map,
      of: String,
      default: {},
    },

    packSizes: [
      {
        name: {
          type: String,
        },

        price: {
          type: Number,
        },
      },
    ],

    offers: [
      {
        title: {
          type: String,
        },

        description: {
          type: String,
        },

        discount: {
          type: Number,
          default: 0,
        },

        validTill: {
          type: Date,
        },
      },
    ],

    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Product", productSchema);
