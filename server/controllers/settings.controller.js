const bcrypt = require("bcryptjs");
const User = require("../models/User");
const UserSettings = require("../models/UserSettings");

const getUserId = (req) => req.user?.id || req.user?._id || req.user?.userId;

const DEFAULTS = {
  notifications: {
    messages: true,
    enquiries: true,
    offers: true,
    reviews: true,
    events: false,
  },
  preferences: {
    language: "English (India)",
    theme: "light",
    currency: "INR (₹) - Indian Rupee",
    distanceUnit: "Kilometers (km)",
  },
  security: { twoFactorEnabled: false },
  connectedAccounts: {
    google: false,
    facebook: false,
    apple: false,
    whatsapp: false,
  },
};

async function getOrCreateSettings(userId) {
  let settings = await UserSettings.findOne({ user: userId });
  if (!settings) settings = await UserSettings.create({ user: userId });
  return settings;
}

const plain = (value) => (value?.toObject ? value.toObject() : value || {});

exports.getSettings = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });

    const user = await User.findById(userId)
      .select("fullName email mobile profileImage isVerified createdAt")
      .lean();
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    const settings = await getOrCreateSettings(userId);
    const data = {
      profile: {
        id: user._id,
        fullName: user.fullName || "",
        email: user.email || "",
        mobile: user.mobile || "",
        profileImage: user.profileImage || "",
        isVerified: Boolean(user.isVerified),
        memberSince: user.createdAt,
      },
      notifications: {
        ...DEFAULTS.notifications,
        ...plain(settings.notifications),
      },
      preferences: { ...DEFAULTS.preferences, ...plain(settings.preferences) },
      security: { ...DEFAULTS.security, ...plain(settings.security) },
      connectedAccounts: {
        ...DEFAULTS.connectedAccounts,
        ...plain(settings.connectedAccounts),
      },
    };

    return res.json({ success: true, data });
  } catch (error) {
    console.error("Get settings error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Unable to fetch account settings",
        error: error.message,
      });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });

    const patch = {};
    for (const key of ["fullName", "email", "mobile", "profileImage"]) {
      if (typeof req.body?.[key] === "string")
        patch[key] = req.body[key].trim();
    }
    if (!patch.fullName)
      return res
        .status(400)
        .json({ success: false, message: "Full name is required" });
    if (patch.email && !/^\S+@\S+\.\S+$/.test(patch.email))
      return res
        .status(400)
        .json({ success: false, message: "Enter a valid email address" });

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: patch },
      { new: true, runValidators: true },
    )
      .select("fullName email mobile profileImage isVerified createdAt")
      .lean();
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    return res.json({
      success: true,
      message: "Profile updated successfully",
      data: { ...user, id: user._id },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Unable to update profile",
        error: error.message,
      });
  }
};

exports.updatePassword = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword)
      return res
        .status(400)
        .json({
          success: false,
          message: "Current and new password are required",
        });
    if (newPassword.length < 6)
      return res
        .status(400)
        .json({
          success: false,
          message: "New password must be at least 6 characters",
        });

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    const field =
      user.password != null
        ? "password"
        : user.passwordHash != null
          ? "passwordHash"
          : null;
    if (!field)
      return res
        .status(500)
        .json({
          success: false,
          message: "Password field was not found in User model",
        });

    const valid = await bcrypt.compare(currentPassword, user[field]);
    if (!valid)
      return res
        .status(400)
        .json({ success: false, message: "Current password is incorrect" });

    user[field] = await bcrypt.hash(newPassword, 10);
    await user.save();
    return res.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Update password error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Unable to update password",
        error: error.message,
      });
  }
};

exports.updateNotifications = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });
    const allowed = ["messages", "enquiries", "offers", "reviews", "events"];
    const patch = {};
    for (const key of allowed)
      if (typeof req.body?.[key] === "boolean")
        patch[`notifications.${key}`] = req.body[key];
    if (!Object.keys(patch).length)
      return res
        .status(400)
        .json({
          success: false,
          message: "No valid notification setting supplied",
        });
    const settings = await UserSettings.findOneAndUpdate(
      { user: userId },
      { $set: patch },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    return res.json({
      success: true,
      message: "Notification settings updated",
      data: { ...DEFAULTS.notifications, ...plain(settings.notifications) },
    });
  } catch (error) {
    console.error("Notification settings error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Unable to update notification settings",
        error: error.message,
      });
  }
};

exports.updatePreferences = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });
    const allowed = ["language", "theme", "currency", "distanceUnit"];
    const patch = {};
    for (const key of allowed)
      if (typeof req.body?.[key] === "string")
        patch[`preferences.${key}`] = req.body[key];
    if (
      patch["preferences.theme"] &&
      !["light", "dark"].includes(patch["preferences.theme"])
    )
      delete patch["preferences.theme"];
    if (!Object.keys(patch).length)
      return res
        .status(400)
        .json({ success: false, message: "No valid preference supplied" });
    const settings = await UserSettings.findOneAndUpdate(
      { user: userId },
      { $set: patch },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    return res.json({
      success: true,
      message: "Preferences updated",
      data: { ...DEFAULTS.preferences, ...plain(settings.preferences) },
    });
  } catch (error) {
    console.error("Preferences error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Unable to update preferences",
        error: error.message,
      });
  }
};

exports.updateSecurity = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });
    if (typeof req.body?.twoFactorEnabled !== "boolean")
      return res
        .status(400)
        .json({ success: false, message: "twoFactorEnabled must be boolean" });
    const settings = await UserSettings.findOneAndUpdate(
      { user: userId },
      { $set: { "security.twoFactorEnabled": req.body.twoFactorEnabled } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    return res.json({
      success: true,
      message: "Security settings updated",
      data: { ...DEFAULTS.security, ...plain(settings.security) },
    });
  } catch (error) {
    console.error("Security settings error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Unable to update security settings",
        error: error.message,
      });
  }
};

exports.updateConnectedAccount = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });
    const providers = ["google", "facebook", "apple", "whatsapp"];
    const { provider, connected } = req.body || {};
    if (!providers.includes(provider) || typeof connected !== "boolean")
      return res
        .status(400)
        .json({ success: false, message: "Invalid connected account request" });
    const settings = await UserSettings.findOneAndUpdate(
      { user: userId },
      { $set: { [`connectedAccounts.${provider}`]: connected } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    return res.json({
      success: true,
      message: `${provider} account updated`,
      data: {
        ...DEFAULTS.connectedAccounts,
        ...plain(settings.connectedAccounts),
      },
    });
  } catch (error) {
    console.error("Connected account error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Unable to update connected account",
        error: error.message,
      });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });
    await UserSettings.deleteOne({ user: userId });
    await User.findByIdAndDelete(userId);
    return res.json({ success: true, message: "Account deleted successfully" });
  } catch (error) {
    console.error("Delete account error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Unable to delete account",
        error: error.message,
      });
  }
};
