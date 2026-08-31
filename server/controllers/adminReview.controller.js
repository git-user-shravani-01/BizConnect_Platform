const mongoose = require("mongoose");
const Review = require("../models/Review");
const User = require("../models/User");
const Business = require("../models/Business");
const Service = require("../models/Service");
const Product = require("../models/Product");

const VALID_STATUSES = [
  "Approved",
  "Pending",
  "Rejected",
  "Reported",
  "Hidden",
];
const VALID_TYPES = ["Service", "Product", "Business"];
const VALID_SOURCES = ["Website", "Google", "Facebook", "Other"];

const isObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const normalizeStatus = (review) => {
  if (
    review?.moderationStatus &&
    VALID_STATUSES.includes(review.moderationStatus)
  ) {
    return review.moderationStatus;
  }
  return review?.status === true ? "Approved" : "Pending";
};

const getType = (review) => {
  if (review?.service) return "Service";
  if (review?.product) return "Product";
  return "Business";
};

const populateReview = (query) =>
  query
    .populate("user", "fullName firstName lastName email mobile profileImage")
    .populate("business", "businessName email mobile city state logo")
    .populate("service", "serviceName slug image")
    .populate("product", "productName name slug image");

function normalizeReview(review) {
  const item =
    typeof review.toObject === "function" ? review.toObject() : review;
  const moderationStatus = normalizeStatus(item);
  const type = getType(item);

  const fullName =
    item.user?.fullName ||
    [item.user?.firstName, item.user?.lastName].filter(Boolean).join(" ") ||
    "Unknown User";

  return {
    ...item,
    id: item._id,
    moderationStatus,
    normalizedStatus: moderationStatus,
    type,
    userDisplayName: fullName,
    userEmail: item.user?.email || "",
    userMobile: item.user?.mobile || "",
    businessName: item.business?.businessName || "Unknown Business",
    itemName:
      item.service?.serviceName ||
      item.product?.productName ||
      item.product?.name ||
      "Business Review",
    source: item.source || "Website",
  };
}

async function relationIds(search) {
  const q = String(search || "").trim();
  if (!q)
    return { userIds: [], businessIds: [], serviceIds: [], productIds: [] };

  const regex = { $regex: q, $options: "i" };
  const [users, businesses, services, products] = await Promise.all([
    User.find({
      $or: [
        { fullName: regex },
        { firstName: regex },
        { lastName: regex },
        { email: regex },
        { mobile: regex },
      ],
    })
      .select("_id")
      .lean(),
    Business.find({
      $or: [
        { businessName: regex },
        { email: regex },
        { city: regex },
        { state: regex },
      ],
    })
      .select("_id")
      .lean(),
    Service.find({ $or: [{ serviceName: regex }, { slug: regex }] })
      .select("_id")
      .lean(),
    Product.find({
      $or: [{ productName: regex }, { name: regex }, { slug: regex }],
    })
      .select("_id")
      .lean(),
  ]);

  return {
    userIds: users.map((x) => x._id),
    businessIds: businesses.map((x) => x._id),
    serviceIds: services.map((x) => x._id),
    productIds: products.map((x) => x._id),
  };
}

async function buildFilter(query) {
  const {
    search = "",
    type = "all",
    status = "all",
    rating = "all",
    source = "all",
    business = "all",
    startDate = "",
    endDate = "",
  } = query;

  const filter = {};
  const searchText = String(search).trim();

  if (searchText) {
    const regex = { $regex: searchText, $options: "i" };
    const relations = await relationIds(searchText);
    filter.$or = [
      { comment: regex },
      { response: regex },
      { reportReason: regex },
    ];
    if (relations.userIds.length)
      filter.$or.push({ user: { $in: relations.userIds } });
    if (relations.businessIds.length)
      filter.$or.push({ business: { $in: relations.businessIds } });
    if (relations.serviceIds.length)
      filter.$or.push({ service: { $in: relations.serviceIds } });
    if (relations.productIds.length)
      filter.$or.push({ product: { $in: relations.productIds } });
  }

  if (business !== "all" && business && isObjectId(business))
    filter.business = business;

  if (rating !== "all" && rating !== "") {
    const numericRating = Number(rating);
    if (numericRating >= 1 && numericRating <= 5) filter.rating = numericRating;
  }

  if (source !== "all" && VALID_SOURCES.includes(source))
    filter.source = source;

  if (type !== "all") {
    if (type === "Service") filter.service = { $ne: null };
    else if (type === "Product") filter.product = { $ne: null };
    else if (type === "Business") {
      filter.service = null;
      filter.product = null;
    }
  }

  if (status !== "all" && VALID_STATUSES.includes(status)) {
    if (status === "Approved") {
      filter.$and = [
        ...(filter.$and || []),
        {
          $or: [
            { moderationStatus: "Approved" },
            { moderationStatus: { $exists: false }, status: true },
          ],
        },
      ];
    } else if (status === "Pending") {
      filter.$and = [
        ...(filter.$and || []),
        {
          $or: [
            { moderationStatus: "Pending" },
            { moderationStatus: { $exists: false }, status: false },
          ],
        },
      ];
    } else {
      filter.moderationStatus = status;
    }
  }

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate)
      filter.createdAt.$gte = new Date(`${startDate}T00:00:00.000Z`);
    if (endDate) filter.createdAt.$lte = new Date(`${endDate}T23:59:59.999Z`);
  }

  return filter;
}

async function countStatus(status) {
  if (status === "Approved") {
    return Review.countDocuments({
      $or: [
        { moderationStatus: "Approved" },
        { moderationStatus: { $exists: false }, status: true },
      ],
    });
  }
  if (status === "Pending") {
    return Review.countDocuments({
      $or: [
        { moderationStatus: "Pending" },
        { moderationStatus: { $exists: false }, status: false },
      ],
    });
  }
  return Review.countDocuments({ moderationStatus: status });
}

async function getFilterOptions() {
  const [businessIds] = await Promise.all([
    Review.distinct("business", { business: { $ne: null } }),
  ]);

  const businesses = businessIds.length
    ? await Business.find({ _id: { $in: businessIds } })
        .select("_id businessName city state")
        .sort({ businessName: 1 })
        .lean()
    : [];

  return { businesses, types: VALID_TYPES, sources: VALID_SOURCES };
}

exports.getReviews = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const filter = await buildFilter(req.query);
    const skip = (page - 1) * limit;

    const [total, rows, stats, filters] = await Promise.all([
      Review.countDocuments(filter),
      populateReview(
        Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      ),
      Promise.all([
        Review.countDocuments({}),
        countStatus("Approved"),
        countStatus("Pending"),
        countStatus("Rejected"),
        countStatus("Reported"),
        countStatus("Hidden"),
      ]),
      getFilterOptions(),
    ]);

    const [totalReviews, approved, pending, rejected, reported, hidden] = stats;

    res.json({
      success: true,
      data: rows.map(normalizeReview),
      stats: { totalReviews, approved, pending, rejected, reported, hidden },
      filters,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    });
  } catch (error) {
    console.error("Admin Reviews GET Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to load reviews",
    });
  }
};

exports.getReviewById = async (req, res) => {
  try {
    if (!isObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid review ID" });
    const review = await populateReview(Review.findById(req.params.id));
    if (!review)
      return res
        .status(404)
        .json({ success: false, message: "Review not found" });
    res.json({ success: true, data: normalizeReview(review) });
  } catch (error) {
    console.error("Admin Review GET ONE Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to load review",
    });
  }
};

exports.moderateReview = async (req, res) => {
  try {
    if (!isObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid review ID" });
    const { moderationStatus } = req.body;
    if (!VALID_STATUSES.includes(moderationStatus))
      return res
        .status(400)
        .json({ success: false, message: "Invalid moderation status" });

    const update = {
      moderationStatus,
      status: moderationStatus === "Approved",
    };

    const review = await populateReview(
      Review.findByIdAndUpdate(req.params.id, update, {
        new: true,
        runValidators: true,
      }),
    );
    if (!review)
      return res
        .status(404)
        .json({ success: false, message: "Review not found" });

    res.json({
      success: true,
      message: `Review marked as ${moderationStatus}`,
      data: normalizeReview(review),
    });
  } catch (error) {
    console.error("Admin Review Moderation Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to moderate review",
    });
  }
};

exports.updateReview = async (req, res) => {
  try {
    if (!isObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid review ID" });

    const allowed = ["comment", "response", "source", "rating", "reportReason"];
    const updates = {};
    for (const key of allowed)
      if (req.body[key] !== undefined) updates[key] = req.body[key];

    if (updates.rating !== undefined) {
      const rating = Number(updates.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5)
        return res
          .status(400)
          .json({ success: false, message: "Rating must be between 1 and 5" });
      updates.rating = rating;
    }
    if (updates.source && !VALID_SOURCES.includes(updates.source))
      return res
        .status(400)
        .json({ success: false, message: "Invalid review source" });

    const review = await populateReview(
      Review.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      }),
    );
    if (!review)
      return res
        .status(404)
        .json({ success: false, message: "Review not found" });

    res.json({
      success: true,
      message: "Review updated successfully",
      data: normalizeReview(review),
    });
  } catch (error) {
    console.error("Admin Review UPDATE Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update review",
    });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    if (!isObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid review ID" });
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review)
      return res
        .status(404)
        .json({ success: false, message: "Review not found" });
    res.json({
      success: true,
      message: "Review deleted successfully",
      id: req.params.id,
    });
  } catch (error) {
    console.error("Admin Review DELETE Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete review",
    });
  }
};

exports.bulkModerateReviews = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter(isObjectId)
      : [];
    const { moderationStatus } = req.body;
    if (!ids.length)
      return res.status(400).json({
        success: false,
        message: "At least one valid review ID is required",
      });
    if (!VALID_STATUSES.includes(moderationStatus))
      return res
        .status(400)
        .json({ success: false, message: "Invalid moderation status" });

    const result = await Review.updateMany(
      { _id: { $in: ids } },
      { $set: { moderationStatus, status: moderationStatus === "Approved" } },
    );

    res.json({
      success: true,
      message: `${result.modifiedCount} review(s) updated`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Admin Reviews Bulk Moderation Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to bulk update reviews",
    });
  }
};

exports.bulkDeleteReviews = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids)
      ? req.body.ids.filter(isObjectId)
      : [];
    if (!ids.length)
      return res.status(400).json({
        success: false,
        message: "At least one valid review ID is required",
      });

    const result = await Review.deleteMany({ _id: { $in: ids } });
    res.json({
      success: true,
      message: `${result.deletedCount} review(s) deleted`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Admin Reviews Bulk Delete Error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to bulk delete reviews",
    });
  }
};
