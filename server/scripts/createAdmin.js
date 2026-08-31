const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "..", ".env"),
});

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");

const MONGODB_URI = process.env.MONGODB_URI;

const ADMIN_EMAIL = "admin@bizconnect.com";
const ADMIN_PASSWORD = "Admin@12345";
const ADMIN_NAME = "BizConnect Admin";
const ADMIN_MOBILE = "9999999999";

async function createAdmin() {
  try {
    console.log("=================================");
    console.log("Creating BizConnect Admin");
    console.log("=================================");

    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI is missing. Check server/.env");
    }

    console.log("Connecting to MongoDB...");

    await mongoose.connect(MONGODB_URI);

    console.log("✅ MongoDB Connected");

    let admin = await User.findOne({
      email: ADMIN_EMAIL,
    });

    if (admin) {
      console.log("⚠️ Admin already exists");

      // Make sure this account is actually an admin
      admin.role = "admin";
      admin.isActive = true;
      admin.isVerified = true;
      admin.isMobileVerified = true;

      // Reset password to the known admin password
      admin.password = await bcrypt.hash(ADMIN_PASSWORD, 10);

      await admin.save();

      console.log("✅ Existing admin account updated");
    } else {
      const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

      admin = await User.create({
        fullName: ADMIN_NAME,
        email: ADMIN_EMAIL,
        mobile: ADMIN_MOBILE,
        password: hashedPassword,
        role: "admin",
        isVerified: true,
        isActive: true,
        isMobileVerified: true,
      });

      console.log("✅ New admin account created");
    }

    console.log("");
    console.log("=================================");
    console.log("ADMIN LOGIN DETAILS");
    console.log("=================================");
    console.log("Email    :", ADMIN_EMAIL);
    console.log("Password :", ADMIN_PASSWORD);
    console.log("Role     : admin");
    console.log("=================================");
    console.log("✅ You can now test login in Postman");
    console.log("=================================");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("");
    console.error("❌ Admin creation failed:");
    console.error(error);

    try {
      await mongoose.disconnect();
    } catch {}

    process.exit(1);
  }
}

createAdmin();
