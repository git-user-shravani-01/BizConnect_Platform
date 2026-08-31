const AuditLog = require("../models/AuditLog");

function getClientIp(req) {
  if (!req) return "";

  const forwarded = req.headers?.["x-forwarded-for"];

  if (forwarded) {
    return String(forwarded).split(",")[0].trim();
  }

  return (
    req.ip || req.socket?.remoteAddress || req.connection?.remoteAddress || ""
  );
}

function getUserAgent(req) {
  return req?.headers?.["user-agent"] || "";
}

function getUserId(user) {
  if (!user) return null;

  return user._id || user.id || user.userId || null;
}

function getUserName(user, fallback = "Unknown") {
  if (!user) return fallback;

  return (
    user.fullName ||
    user.name ||
    user.businessName ||
    user.ownerName ||
    user.email ||
    fallback
  );
}

function getUserRole(user, fallback = "user") {
  if (!user) return fallback;

  return String(
    user.role || user.userType || user.accountType || fallback,
  ).toLowerCase();
}

/**
 * Creates an audit log.
 *
 * IMPORTANT:
 * Audit failures should never break the actual login/logout request.
 */
async function createAuditLog({
  req,
  action,
  description,
  user = null,
  role = null,
  category = "Authentication",
  metadata = {},
  changes = {},
}) {
  try {
    const performedBy = getUserId(user);

    const performedByName = getUserName(user);

    const performedByRole = String(role || getUserRole(user)).toLowerCase();

    const log = await AuditLog.create({
      action,
      description,
      category,

      performedBy,

      performedByName,
      performedByRole,

      section: "Authentication",

      changes,

      ipAddress: getClientIp(req),

      userAgent: getUserAgent(req),

      metadata: {
        ...metadata,

        source: "authentication",
        method: req?.method || "",
        endpoint: req?.originalUrl || req?.url || "",
      },
    });

    return log;
  } catch (error) {
    console.error("Audit log creation failed:", error.message);

    // NEVER allow audit logging to break authentication.
    return null;
  }
}

async function logLogin(req, user, role = null, extraMetadata = {}) {
  return createAuditLog({
    req,
    user,
    role,
    action: "LOGIN",
    description: `${getUserName(user)} logged in`,
    category: "Authentication",
    metadata: {
      event: "login",
      ...extraMetadata,
    },
  });
}

async function logLogout(req, user, role = null, extraMetadata = {}) {
  return createAuditLog({
    req,
    user,
    role,
    action: "LOGOUT",
    description: `${getUserName(user)} logged out`,
    category: "Authentication",
    metadata: {
      event: "logout",
      ...extraMetadata,
    },
  });
}

async function logFailedLogin(
  req,
  identity,
  role = "unknown",
  extraMetadata = {},
) {
  try {
    await AuditLog.create({
      action: "LOGIN_FAILED",

      description: `Failed login attempt for ${identity || "unknown account"}`,

      category: "Authentication",

      performedBy: null,

      performedByName: identity || "Unknown",

      performedByRole: String(role).toLowerCase(),

      section: "Authentication",

      changes: {},

      ipAddress: getClientIp(req),

      userAgent: getUserAgent(req),

      metadata: {
        event: "login_failed",
        identity: identity || "",
        ...extraMetadata,
      },
    });
  } catch (error) {
    console.error("Failed-login audit creation failed:", error.message);
  }
}

module.exports = {
  createAuditLog,
  logLogin,
  logLogout,
  logFailedLogin,
};
