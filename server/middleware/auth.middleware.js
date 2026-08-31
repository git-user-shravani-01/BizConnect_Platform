const jwt = require("jsonwebtoken");

module.exports = function authMiddleware(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "User authentication required" });
    }

    const secret = process.env.JWT_SECRET || process.env.JWT_SECRET_KEY;
    if (!secret) {
      console.error("JWT_SECRET/JWT_SECRET_KEY is missing in .env");
      return res
        .status(500)
        .json({
          success: false,
          message: "Server authentication configuration is missing",
        });
    }

    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    return res
      .status(401)
      .json({
        success: false,
        message: "Invalid or expired authentication token",
      });
  }
};
