const adminOnly = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const role = String(
      req.user.role || req.user.userType || req.user.accountType || "",
    )
      .trim()
      .toLowerCase();

    if (role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }

    next();
  } catch (error) {
    console.error("Admin Middleware Error:", error.message);

    return res.status(403).json({
      success: false,
      message: "Admin access denied",
    });
  }
};

module.exports = adminOnly;
