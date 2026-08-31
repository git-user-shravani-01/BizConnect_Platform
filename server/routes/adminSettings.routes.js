const express = require("express");
const mongoose = require("mongoose");
const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const router = express.Router();

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: "global" },
    general: { type: mongoose.Schema.Types.Mixed, default: {} },
    website: { type: mongoose.Schema.Types.Mixed, default: {} },
    email: { type: mongoose.Schema.Types.Mixed, default: {} },
    sms: { type: mongoose.Schema.Types.Mixed, default: {} },
    social: { type: mongoose.Schema.Types.Mixed, default: {} },
    roles: { type: mongoose.Schema.Types.Mixed, default: {} },
    security: { type: mongoose.Schema.Types.Mixed, default: {} },
    system: { type: mongoose.Schema.Types.Mixed, default: {} },
    api: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, collection: "adminsettings" },
);
const AdminSettings =
  mongoose.models.AdminSettings ||
  mongoose.model("AdminSettings", settingsSchema);

const DEFAULTS = {
  general: {
    platformName: "BizConnect India",
    platformEmail: "hello@bizconnectindia.com",
    tagline: "Discover • Connect • Grow",
    supportPhone: "+91 20 1234 5678",
    supportEmail: "support@bizconnectindia.com",
    timeZone: "(GMT+05:30) Asia/Kolkata",
    dateFormat: "DD MMM YYYY (17 Jun 2025)",
    timeFormat: "24 Hours",
    contactPhone: "+91 98765 43210",
    address:
      "BizConnect India Pvt. Ltd., 123, Business Park, Hinjewadi, Pune, Maharashtra - 411057, India",
    logo: "",
    favicon: "",
    description:
      "BizConnect India is a unified platform to discover, connect and grow with the best businesses, services and products across India.",
  },
  website: {
    siteUrl: "http://localhost:3000",
    seoTitle: "BizConnect India",
    seoDescription: "Discover, connect and grow with businesses across India.",
    maintenanceMode: false,
    publicRegistration: true,
    showReviews: true,
    showOffers: true,
  },
  email: {
    smtpHost: "",
    smtpPort: "587",
    smtpUser: "",
    smtpPassword: "",
    fromName: "BizConnect India",
    fromEmail: "noreply@bizconnectindia.com",
    enabled: true,
  },
  sms: { provider: "", senderId: "BIZCON", apiKey: "", enabled: false },
  social: { google: false, facebook: false, apple: false, linkedin: false },
  roles: {
    allowAdminCreation: false,
    defaultRole: "Admin",
    sessionHours: "24",
    requireApproval: true,
  },
  security: {
    twoFactorRequired: false,
    minPasswordLength: 8,
    maxLoginAttempts: 5,
    lockoutMinutes: 15,
    forceHttps: false,
  },
  system: {
    cacheEnabled: true,
    autoBackup: true,
    backupFrequency: "Daily",
    logsRetentionDays: 90,
    maintenanceMessage:
      "We are performing scheduled maintenance. Please check back shortly.",
  },
  api: {
    rateLimitPerMinute: 120,
    apiVersion: "v1",
    webhookUrl: "",
    allowCors: true,
  },
};

const mergeDefaults = (doc) => {
  const out = {};
  for (const key of Object.keys(DEFAULTS))
    out[key] = { ...DEFAULTS[key], ...(doc?.[key] || {}) };
  return out;
};

function safeRequire(path) {
  try {
    return require(path);
  } catch {
    return null;
  }
}

async function getStats() {
  const User = safeRequire("../models/User");
  const Business = safeRequire("../models/Business");
  const Enquiry = safeRequire("../models/Enquiry");
  const Payment = safeRequire("../models/AdminPaymentTransaction");
  const [users, businesses, enquiries] = await Promise.all([
    User ? User.countDocuments() : 0,
    Business ? Business.countDocuments() : 0,
    Enquiry ? Enquiry.countDocuments() : 0,
  ]);
  let revenue = 0;
  if (Payment) {
    try {
      const rows = await Payment.aggregate([
        {
          $match: {
            $or: [
              { status: "Paid" },
              { status: "paid" },
              { paymentStatus: "Paid" },
              { paymentStatus: "paid" },
            ],
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);
      revenue = rows?.[0]?.total || 0;
    } catch {}
  }
  return { users, businesses, enquiries, revenue, uptime: "99.9%" };
}

async function getAuditLogs() {
  const Audit = safeRequire("../models/AuditLog");

  if (!Audit) {
    console.error("AuditLog model could not be loaded");
    return [];
  }

  try {
    const logs = await Audit.find({}).sort({ createdAt: -1 }).limit(8).lean();

    return logs.map((log) => ({
      ...log,
      id: log._id?.toString(),
      timestamp: log.createdAt || log.timestamp,
      user: log.performedByName || log.performedByRole || "Admin",
    }));
  } catch (error) {
    console.error("Audit logs fetch error:", error);
    return [];
  }
}

router.get("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    let doc = await AdminSettings.findOne({ key: "global" }).lean();
    if (!doc) {
      doc = await AdminSettings.create({ key: "global", ...DEFAULTS });
      doc = doc.toObject();
    }
    const settings = mergeDefaults(doc);
    const stats = await getStats();
    const auditLogs = await getAuditLogs();
    const env = process.env;
    const dbReady = mongoose.connection.readyState === 1;
    const data = {
      settings,
      stats,
      auditLogs,
      admin: {
        name: req.user?.fullName || req.user?.name || "Admin",
        role: req.user?.role || "Super Admin",
      },
      systemStatus: {
        website: "Online",
        database: dbReady ? "Connected" : "Disconnected",
        server: "Running",
        email:
          settings.email.enabled &&
          (settings.email.smtpHost ||
            env.SMTP_HOST ||
            env.EMAIL_HOST ||
            env.MAIL_HOST)
            ? "Active"
            : "Not configured",
        sms:
          settings.sms.enabled &&
          (settings.sms.provider || env.TWILIO_ACCOUNT_SID || env.SMS_PROVIDER)
            ? "Active"
            : "Not configured",
        payment:
          env.RAZORPAY_KEY_ID ||
          env.STRIPE_SECRET_KEY ||
          env.PAYMENT_GATEWAY_KEY
            ? "Active"
            : "Not configured",
        lastBackup: null,
      },
    };
    return res.json({ success: true, data });
  } catch (error) {
    console.error("Admin settings GET error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to load admin settings" });
  }
});

router.patch("/", authMiddleware, adminOnly, async (req, res) => {
  try {
    const allowed = Object.keys(DEFAULTS);
    const patch = {};

    // -----------------------------------------
    // 1. Collect valid settings sections
    // -----------------------------------------
    for (const section of allowed) {
      if (
        req.body?.[section] &&
        typeof req.body[section] === "object" &&
        !Array.isArray(req.body[section])
      ) {
        patch[section] = req.body[section];
      }
    }

    if (!Object.keys(patch).length) {
      return res.status(400).json({
        success: false,
        message: "No valid settings supplied",
      });
    }

    // -----------------------------------------
    // 2. Validation
    // -----------------------------------------
    if (
      patch.general?.platformEmail &&
      !/^\S+@\S+\.\S+$/.test(patch.general.platformEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid platform email",
      });
    }

    if (
      patch.general?.supportEmail &&
      !/^\S+@\S+\.\S+$/.test(patch.general.supportEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid support email",
      });
    }

    if (
      patch.security?.minPasswordLength != null &&
      Number(patch.security.minPasswordLength) < 6
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum password length must be at least 6",
      });
    }

    if (
      patch.api?.rateLimitPerMinute != null &&
      Number(patch.api.rateLimitPerMinute) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "API rate limit must be at least 1",
      });
    }

    // -----------------------------------------
    // 3. Get previous settings
    // -----------------------------------------
    let existingDoc = await AdminSettings.findOne({
      key: "global",
    }).lean();

    if (!existingDoc) {
      existingDoc = {
        key: "global",
        ...DEFAULTS,
      };
    }

    const oldSettings = mergeDefaults(existingDoc);

    // -----------------------------------------
    // 4. Build update
    // -----------------------------------------
    const update = {};

    for (const section of allowed) {
      if (patch[section]) {
        update[section] = patch[section];
      }
    }

    // -----------------------------------------
    // 5. Save settings
    // -----------------------------------------
    const doc = await AdminSettings.findOneAndUpdate(
      { key: "global" },
      {
        $set: update,
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    const newSettings = mergeDefaults(doc.toObject());

    // -----------------------------------------
    // 6. Calculate exactly what changed
    // -----------------------------------------
    const changes = {};
    const changedSections = [];

    for (const section of Object.keys(patch)) {
      const oldSection = oldSettings[section] || {};
      const newSection = newSettings[section] || {};

      const sectionChanges = {};

      const fields = new Set([
        ...Object.keys(oldSection),
        ...Object.keys(newSection),
      ]);

      for (const field of fields) {
        const oldValue = oldSection[field];
        const newValue = newSection[field];

        if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
          sectionChanges[field] = {
            oldValue,
            newValue,
          };
        }
      }

      if (Object.keys(sectionChanges).length > 0) {
        changes[section] = sectionChanges;
        changedSections.push(section);
      }
    }

    // -----------------------------------------
    // 7. Create audit log
    // -----------------------------------------
    try {
      const AuditLog = require("../models/AuditLog");

      const adminName =
        req.user?.fullName || req.user?.name || req.user?.email || "Admin";

      const adminRole = req.user?.role || "Admin";

      const userId = req.user?._id || req.user?.id || null;

      const ipAddress =
        req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
        req.socket?.remoteAddress ||
        req.ip ||
        "";

      const userAgent = req.headers["user-agent"] || "";

      const sectionText =
        changedSections.length > 0
          ? changedSections.join(", ")
          : Object.keys(patch).join(", ");

      await AuditLog.create({
        action: "UPDATE_SETTINGS",

        description:
          changedSections.length > 0
            ? `Admin updated ${sectionText} settings`
            : "Admin updated platform settings",

        category: "Settings",

        performedBy: userId,

        performedByName: adminName,

        performedByRole: adminRole,

        section: sectionText,

        changes,

        ipAddress,

        userAgent,

        metadata: {
          source: "admin-settings",
          method: "PATCH",
          endpoint: "/api/admin/settings",
          changedSections,
        },
      });

      console.log(`✅ Audit log created: ${adminName} updated ${sectionText}`);
    } catch (auditError) {
      // Do NOT fail the settings update if audit logging has a problem.
      console.error("⚠️ Audit log creation failed:", auditError);
    }

    // -----------------------------------------
    // 8. Return updated settings
    // -----------------------------------------
    return res.json({
      success: true,
      message: "Admin settings updated successfully",
      data: newSettings,
    });
  } catch (error) {
    console.error("Admin settings PATCH error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save admin settings",
    });
  }
});

module.exports = router;
