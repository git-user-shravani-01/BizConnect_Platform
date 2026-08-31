const Promotion = require("../models/Promotion");

exports.getAdminPromotions = async (req, res) => {
  try {
    const promotions = await Promotion.find({})
      .sort({ createdAt: -1 })
      .lean();

    const total = promotions.length;

    const active = promotions.filter(
      (p) => String(p.status || "").toLowerCase() === "active"
    ).length;

    const scheduled = promotions.filter(
      (p) => String(p.status || "").toLowerCase() === "scheduled"
    ).length;

    const expired = promotions.filter(
      (p) => String(p.status || "").toLowerCase() === "expired"
    ).length;

    const draft = promotions.filter(
      (p) => String(p.status || "").toLowerCase() === "draft"
    ).length;

    const totalRedemptions = promotions.reduce(
      (sum, p) =>
        sum +
        Number(
          p.redemptions ||
          p.redeemedCount ||
          p.totalRedemptions ||
          0
        ),
      0
    );

    const totalRevenue = promotions.reduce(
      (sum, p) =>
        sum +
        Number(
          p.revenueGenerated ||
          p.revenue ||
          p.grandTotal ||
          0
        ),
      0
    );

    const formattedPromotions = promotions.map((p) => ({
      ...p,
      id: p._id,
      title:
        p.title ||
        p.promotionTitle ||
        p.campaignName ||
        p.name ||
        "Untitled Promotion",
      businessName:
        p.businessName ||
        p.business?.businessName ||
        p.business?.name ||
        "Business",
      promotionType:
        p.promotionType ||
        p.type ||
        "Discount",
      target:
        p.target ||
        p.targetType ||
        "All",
      status: p.status || "Active",
      redemptions:
        p.redemptions ||
        p.redeemedCount ||
        p.totalRedemptions ||
        0,
      impressions: p.impressions || 0,
      revenueGenerated:
        p.revenueGenerated ||
        p.revenue ||
        0
    }));

    res.status(200).json({
      success: true,
      data: {
        promotions: formattedPromotions,
        stats: {
          totalPromotions: total,
          activePromotions: active,
          scheduledPromotions: scheduled,
          expiredPromotions: expired,
          draftPromotions: draft,
          totalRedemptions,
          totalRevenue
        }
      }
    });
  } catch (error) {
    console.error("Admin Promotions Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch promotions",
      error: error.message
    });
  }
};


exports.createAdminPromotion = async (req, res) => {
  try {
    const promotion = await Promotion.create(req.body);

    res.status(201).json({
      success: true,
      message: "Promotion created successfully",
      data: promotion
    });
  } catch (error) {
    console.error("Create Promotion Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create promotion",
      error: error.message
    });
  }
};


exports.updateAdminPromotion = async (req, res) => {
  try {
    const promotion = await Promotion.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: "Promotion not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Promotion updated successfully",
      data: promotion
    });
  } catch (error) {
    console.error("Update Promotion Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update promotion",
      error: error.message
    });
  }
};


exports.deleteAdminPromotion = async (req, res) => {
  try {
    const promotion = await Promotion.findByIdAndDelete(req.params.id);

    if (!promotion) {
      return res.status(404).json({
        success: false,
        message: "Promotion not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Promotion deleted successfully"
    });
  } catch (error) {
    console.error("Delete Promotion Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete promotion",
      error: error.message
    });
  }
};
