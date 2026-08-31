const mongoose = require("mongoose");
const Notification = require("../models/Notification");

const getUserId = (req) => req.user?.id || req.user?._id;

exports.getNotifications = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });

    const { filter = "all", page = 1, limit = 20 } = req.query;
    const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);

    const query = { user: userId };
    if (filter === "unread") query.isRead = false;
    if (["message", "offer", "update", "enquiry"].includes(filter))
      query.type = filter;

    const total = await Notification.countDocuments(query);
    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean();

    const [all, unread, messages, offers, updates, enquiries] =
      await Promise.all([
        Notification.countDocuments({ user: userId }),
        Notification.countDocuments({ user: userId, isRead: false }),
        Notification.countDocuments({
          user: userId,
          type: "message",
          isRead: false,
        }),
        Notification.countDocuments({
          user: userId,
          type: "offer",
          isRead: false,
        }),
        Notification.countDocuments({
          user: userId,
          type: "update",
          isRead: false,
        }),
        Notification.countDocuments({
          user: userId,
          type: "enquiry",
          isRead: false,
        }),
      ]);

    return res.json({
      success: true,
      data: notifications,
      stats: { all, unread, messages, offers, updates, enquiries },
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        hasMore: safePage * safeLimit < total,
      },
    });
  } catch (error) {
    console.error("Get Notifications Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch notifications",
      error: error.message,
    });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });
    if (!mongoose.Types.ObjectId.isValid(id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid notification ID" });

    const notification = await Notification.findOneAndUpdate(
      { _id: id, user: userId },
      { isRead: true },
      { new: true },
    );

    if (!notification)
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    return res.json({
      success: true,
      message: "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to mark notification as read",
      error: error.message,
    });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });

    const result = await Notification.updateMany(
      { user: userId, isRead: false },
      { $set: { isRead: true } },
    );

    return res.json({
      success: true,
      message: "All notifications marked as read",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to mark all notifications as read",
      error: error.message,
    });
  }
};

exports.clearAll = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });

    const result = await Notification.deleteMany({ user: userId });
    return res.json({
      success: true,
      message: "Notifications cleared successfully",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to clear notifications",
      error: error.message,
    });
  }
};
