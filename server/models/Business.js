const mongoose = require("mongoose");

const businessSchema = new mongoose.Schema(
  {
    // ==========================================
    // BUSINESS DETAILS
    // ==========================================

    businessName: {
      type: String,
      required: true,
      trim: true,
    },

    ownerName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    subCategory: {
      type: String,
      default: "",
      trim: true,
    },

    businessType: {
      type: String,
      required: true,
      trim: true,
    },

    yearEstablished: {
      type: String,
      default: "",
      trim: true,
    },

    employees: {
      type: String,
      default: "",
      trim: true,
    },

    gstNumber: {
      type: String,
      default: "",
      trim: true,
      uppercase: true,
    },

    panNumber: {
      type: String,
      default: "",
      trim: true,
      uppercase: true,
    },

    registrationNumber: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    // ==========================================
    // ADDRESS
    // ==========================================

    addressLine1: {
      type: String,
      default: "",
      trim: true,
    },

    addressLine2: {
      type: String,
      default: "",
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    pincode: {
      type: String,
      default: "",
      trim: true,
    },

    // ==========================================
    // BUSINESS IMAGES
    // ==========================================

    logo: {
      type: String,
      default: "",
      trim: true,
    },

    banner: {
      type: String,
      default: "",
      trim: true,
    },

    // ==========================================
    // ADDITIONAL BUSINESS INFORMATION
    // ==========================================

    alternateMobile: {
      type: String,
      default: "",
      trim: true,
    },

    website: {
      type: String,
      default: "",
      trim: true,
    },

    additionalCategories: {
      type: [String],
      default: [],
    },

    openingTime: {
      type: String,
      default: "",
    },

    closingTime: {
      type: String,
      default: "",
    },

    workingDays: {
      type: [String],
      default: [],
    },

    // ==========================================
    // AUTHENTICATION
    // ==========================================

    password: {
      type: String,
      required: true,
      minlength: 8,
    },

    role: {
      type: String,
      default: "business",
      enum: ["business"],
    },

    // ==========================================
    // BUSINESS STATUS
    // ==========================================

    isVerified: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // ==========================================
    // LISTING / PROFILE STATUS
    // ==========================================

    verified: {
      type: Boolean,
      default: false,
    },

    status: {
      type: Boolean,
      default: true,
    },

    featured: {
      type: Boolean,
      default: false,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    reviews: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ==========================================
    // SLUG
    // ==========================================

    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },

    // ==========================================
    // MOBILE OTP
    // ==========================================

    mobileOtp: {
      type: String,
      default: "",
    },

    mobileOtpExpiry: {
      type: Date,
      default: null,
    },

    isMobileVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Business", businessSchema);
