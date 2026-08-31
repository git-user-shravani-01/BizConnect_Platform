const mongoose = require("mongoose");
const AdminNotification = require("../models/AdminNotification");

const seedNotifications = [
  {
    notificationId: "PN-2025-00056",
    title: "Special Offer for Car Services!",
    message:
      "Get 20% off on all car services this weekend only. Book your slot now and avail the offer! Hurry, limited time offer.",
    audience: "Users",
    audienceFilter: "All Users",
    type: "Promotion",
    status: "Sent",
    sentAt: new Date("2025-06-16T10:30:00"),
    sentTo: 12568,
    delivered: 11245,
    opened: 6842,
    clicked: 1982,
    failed: 156,
  },
  {
    notificationId: "PN-2025-00055",
    title: "Verify Your Business Profile",
    message:
      "Complete your business verification to get more visibility and customers.",
    audience: "Businesses",
    audienceFilter: "All Businesses",
    type: "Account",
    status: "Sent",
    sentAt: new Date("2025-06-15T14:15:00"),
    sentTo: 4256,
    delivered: 3919,
    opened: 2750,
    clicked: 1210,
    failed: 337,
  },
  {
    notificationId: "PN-2025-00054",
    title: "Monsoon Mega Sale!",
    message:
      "Big discounts on products. Explore amazing deals now on BizConnect.",
    audience: "Users",
    audienceFilter: "All Users",
    type: "Promotion",
    status: "Scheduled",
    scheduledAt: new Date("2025-06-18T09:00:00"),
    sentTo: 0,
    delivered: 0,
    opened: 0,
    clicked: 0,
    failed: 0,
  },
  {
    notificationId: "PN-2025-00053",
    title: "New Features Update",
    message:
      "We have some exciting new features for you. Check it out and discover what's new.",
    audience: "Users & Businesses",
    audienceFilter: "All",
    type: "Update",
    status: "Sent",
    sentAt: new Date("2025-06-14T11:45:00"),
    sentTo: 16324,
    delivered: 14244,
    opened: 8360,
    clicked: 2480,
    failed: 2080,
  },
  {
    notificationId: "PN-2025-00052",
    title: "Rate & Review Reminder",
    message:
      "How was your experience? Share your valuable review and help businesses improve.",
    audience: "Users",
    audienceFilter: "Active Users",
    type: "Reminder",
    status: "Sent",
    sentAt: new Date("2025-06-13T18:30:00"),
    sentTo: 8452,
    delivered: 7238,
    opened: 4015,
    clicked: 1325,
    failed: 1214,
  },
  {
    notificationId: "PN-2025-00051",
    title: "Premium Listing Offer",
    message:
      "Upgrade to premium listing and get more customers with better visibility.",
    audience: "Businesses",
    audienceFilter: "Not Premium",
    type: "Promotion",
    status: "Failed",
    sentAt: new Date("2025-06-13T10:00:00"),
    sentTo: 1245,
    delivered: 153,
    opened: 42,
    clicked: 12,
    failed: 1092,
  },
  {
    notificationId: "PN-2025-00050",
    title: "Upcoming Maintenance",
    message:
      "Scheduled maintenance on 20th June from 2 AM to 4 AM. Some services may be temporarily unavailable.",
    audience: "Users & Businesses",
    audienceFilter: "All",
    type: "Alert",
    status: "Draft",
    sentTo: 0,
    delivered: 0,
    opened: 0,
    clicked: 0,
    failed: 0,
  },
  {
    notificationId: "PN-2025-00049",
    title: "Weekend Dining Offers",
    message: "Exclusive offers at top restaurants near you.",
    audience: "Users",
    audienceFilter: "Food Category",
    type: "Promotion",
    status: "Scheduled",
    scheduledAt: new Date("2025-06-20T12:00:00"),
    sentTo: 0,
    delivered: 0,
    opened: 0,
    clicked: 0,
    failed: 0,
  },
];

async function ensureSeeded() {
  const count = await AdminNotification.countDocuments();
  if (count > 0) return;
  await AdminNotification.insertMany(seedNotifications);
}

function safeNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function withDerived(item) {
  const sent = safeNumber(item.sentTo);
  return {
    ...item,
    deliveryRate: sent
      ? Number(((safeNumber(item.delivered) / sent) * 100).toFixed(1))
      : 0,
    openRate: sent
      ? Number(((safeNumber(item.opened) / sent) * 100).toFixed(1))
      : 0,
    clickRate: sent
      ? Number(((safeNumber(item.clicked) / sent) * 100).toFixed(1))
      : 0,
    failureRate: sent
      ? Number(((safeNumber(item.failed) / sent) * 100).toFixed(1))
      : 0,
  };
}

exports.getAdminNotifications = async (req, res) => {
  try {
    await ensureSeeded();

    const {
      page = 1,
      limit = 8,
      search = "",
      audience = "all",
      type = "all",
      status = "all",
    } = req.query;

    const safePage = Math.max(parseInt(page, 10) || 1, 1);
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 8, 1), 100);

    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { message: { $regex: search, $options: "i" } },
        { notificationId: { $regex: search, $options: "i" } },
      ];
    }
    if (audience !== "all") query.audience = audience;
    if (type !== "all") query.type = type;
    if (status !== "all") query.status = status;

    const [total, rows] = await Promise.all([
      AdminNotification.countDocuments(query),
      AdminNotification.find(query)
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),
    ]);

    const statsAgg = await AdminNotification.aggregate([
      {
        $group: {
          _id: null,
          totalSent: { $sum: "$sentTo" },
          delivered: { $sum: "$delivered" },
          opened: { $sum: "$opened" },
          clicked: { $sum: "$clicked" },
          failed: { $sum: "$failed" },
        },
      },
    ]);

    const statsBase = statsAgg[0] || {};
    const subscribers = 24673;

    const data = rows.map(withDerived);

    res.json({
      success: true,
      data,
      stats: {
        totalSent: safeNumber(statsBase.totalSent),
        delivered: safeNumber(statsBase.delivered),
        opened: safeNumber(statsBase.opened),
        clicked: safeNumber(statsBase.clicked),
        failed: safeNumber(statsBase.failed),
        subscribers,
      },
      counts: {
        all: await AdminNotification.countDocuments(),
        sent: await AdminNotification.countDocuments({ status: "Sent" }),
        scheduled: await AdminNotification.countDocuments({
          status: "Scheduled",
        }),
        draft: await AdminNotification.countDocuments({ status: "Draft" }),
        failed: await AdminNotification.countDocuments({ status: "Failed" }),
        templates: 24,
      },
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(Math.ceil(total / safeLimit), 1),
      },
    });
  } catch (error) {
    console.error("Admin Notifications Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch admin notifications",
      error: error.message,
    });
  }
};

exports.getAdminNotification = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid notification ID" });
    }

    const item = await AdminNotification.findById(req.params.id).lean();
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });

    res.json({ success: true, data: withDerived(item) });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch notification",
      error: error.message,
    });
  }
};

exports.createAdminNotification = async (req, res) => {
  try {
    const {
      title,
      message,
      audience = "Users",
      audienceFilter = "All Users",
      type = "Promotion",
      status = "Draft",
      sentAt,
      scheduledAt,
      sentTo = 0,
    } = req.body || {};

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required",
      });
    }

    const prefix = "PN-" + new Date().getFullYear() + "-";
    const count = await AdminNotification.countDocuments();
    const notificationId = prefix + String(count + 1).padStart(5, "0");

    const item = await AdminNotification.create({
      notificationId,
      title,
      message,
      audience,
      audienceFilter,
      type,
      status,
      sentAt: sentAt ? new Date(sentAt) : null,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      sentTo: safeNumber(sentTo),
      createdBy: req.user?.name || "Admin",
      createdOn: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Notification created successfully",
      data: withDerived(item.toObject()),
    });
  } catch (error) {
    console.error("Create Admin Notification Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to create notification",
      error: error.message,
    });
  }
};

exports.updateAdminNotificationStatus = async (req, res) => {
  try {
    const { status } = req.body || {};
    const allowed = ["Sent", "Scheduled", "Draft", "Failed"];
    if (!allowed.includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid notification status" });
    }

    const item = await AdminNotification.findByIdAndUpdate(
      req.params.id,
      { status, ...(status === "Sent" ? { sentAt: new Date() } : {}) },
      { new: true, runValidators: true },
    ).lean();

    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });

    res.json({
      success: true,
      message: "Status updated successfully",
      data: withDerived(item),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update notification",
      error: error.message,
    });
  }
};

exports.duplicateAdminNotification = async (req, res) => {
  try {
    const original = await AdminNotification.findById(req.params.id).lean();
    if (!original)
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });

    const count = await AdminNotification.countDocuments();
    const copy = {
      ...original,
      _id: undefined,
      notificationId:
        "PN-" +
        new Date().getFullYear() +
        "-" +
        String(count + 1).padStart(5, "0"),
      title: `${original.title} (Copy)`,
      status: "Draft",
      sentAt: null,
      scheduledAt: null,
      sentTo: 0,
      delivered: 0,
      opened: 0,
      clicked: 0,
      failed: 0,
      createdAt: undefined,
      updatedAt: undefined,
    };

    const item = await AdminNotification.create(copy);
    res
      .status(201)
      .json({ success: true, message: "Notification duplicated", data: item });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to duplicate notification",
      error: error.message,
    });
  }
};

exports.deleteAdminNotification = async (req, res) => {
  try {
    const item = await AdminNotification.findByIdAndDelete(req.params.id);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });

    res.json({ success: true, message: "Notification deleted successfully" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete notification",
      error: error.message,
    });
  }
};
