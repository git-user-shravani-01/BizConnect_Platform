const jwt = require("jsonwebtoken");

const generateToken = (user) => {
  const id = user._id?.toString() || user.id?.toString();

  if (!id) {
    throw new Error("User ID missing while generating token");
  }

  return jwt.sign(
    {
      id: id,
      role: String(user.role || "").toLowerCase(),
    },
    process.env.JWT_SECRET || "bizconnect-secret",
    {
      expiresIn: "7d",
    },
  );
};

module.exports = generateToken;
