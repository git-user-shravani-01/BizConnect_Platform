const Promotion = require("../models/Promotion");

const packages = [
  {
    id: "hero",
    name: "Home Page – Hero Banner",
    size: "1920 x 500",
    price7: 15000,
    price15: 27000,
    price30: 48000,
    price60: 90000,
    price90: 126000,
  },
  {
    id: "search",
    name: "Search Page – Top Banner",
    size: "1200 x 250",
    price7: 6000,
    price15: 10800,
    price30: 18000,
    price60: 33750,
    price90: 50400,
  },
  {
    id: "details-side",
    name: "Business Details – Sidebar",
    size: "500 x 600",
    price7: 4000,
    price15: 7200,
    price30: 12000,
    price60: 22500,
    price90: 35600,
  },
];

exports.getPackages = async (req, res) => {
  res.status(200).json({ success: true, data: packages });
};

exports.createPromotion = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const {
      campaignName,
      objective,
      placements,
      targetAudience,
      duration,
      customStart,
      customEnd,
      banner,
      budget,
      gst,
      grandTotal,
      status,
    } = req.body;

    if (!campaignName || !objective || !duration) {
      return res.status(400).json({
        success: false,
        message: "Campaign name, objective and duration are required",
      });
    }

    const promotion = await Promotion.create({
      business: businessId,
      campaignName,
      objective,
      placements: Array.isArray(placements) ? placements : [],
      targetAudience: targetAudience || {},
      duration: Number(duration),
      customStart,
      customEnd,
      banner: banner || null,
      budget: Number(budget || 0),
      gst: Number(gst || 0),
      grandTotal: Number(grandTotal || 0),
      status: status || "Draft",
    });

    res.status(201).json({
      success: true,
      message: "Promotion campaign saved successfully",
      data: promotion,
    });
  } catch (error) {
    console.error("Create Promotion Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to save promotion campaign",
      error: error.message,
    });
  }
};

exports.getPromotions = async (req, res) => {
  try {
    const businessId = req.user?.id;

    if (!businessId) {
      return res.status(401).json({
        success: false,
        message: "Business authentication required",
      });
    }

    const data = await Promotion.find({ business: businessId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Get Promotions Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch promotions",
      error: error.message,
    });
  }
};
