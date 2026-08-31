const bcrypt = require("bcryptjs");

const Business = require("../models/Business");
const slugify = require("slugify");
const generateToken = require("../utils/generateToken");

const {
  validateBusinessRegister,
} = require("../validations/business.validation");

const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

// ======================================================
// AUDIT LOGGER
// ======================================================

const { logLogin, logLogout, logFailedLogin } = require("../utils/auditLogger");

// ======================================
// Cloudinary Upload
// ======================================

const uploadToCloudinary = (file, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
      },
      (error, result) => {
        if (result) {
          resolve(result);
        } else {
          reject(error);
        }
      },
    );

    streamifier.createReadStream(file.buffer).pipe(stream);
  });
};

// ======================================
// Business Registration
// ======================================

exports.registerBusiness = async (req, res) => {
  try {
    const errors = validateBusinessRegister(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    const {
      businessName,
      ownerName,
      email,
      mobile,
      category,
      subCategory,
      businessType,
      yearEstablished,
      employees,
      gstNumber,
      panNumber,
      registrationNumber,
      description,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      password,
    } = req.body;

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedMobile = String(mobile).trim();

    const existingBusiness = await Business.findOne({
      $or: [{ email: normalizedEmail }, { mobile: normalizedMobile }],
    });

    if (existingBusiness) {
      return res.status(400).json({
        success: false,
        message: "Business already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const slug = slugify(businessName, {
      lower: true,
      strict: true,
    });

    const business = await Business.create({
      businessName,
      ownerName,
      email: normalizedEmail,
      mobile: normalizedMobile,
      category,
      subCategory,
      businessType,
      yearEstablished,
      employees,
      gstNumber,
      panNumber,
      registrationNumber,
      description,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      password: hashedPassword,
      role: "business",
      slug,
    });

    const token = generateToken(business);

    return res.status(201).json({
      success: true,
      message: "Business Registered Successfully",
      token,
      business,
    });
  } catch (error) {
    console.error("============== ERROR ==============");
    console.error(error);
    console.error(error.message);
    console.error(error.stack);
    console.error("===================================");

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// Business Login
// ======================================

exports.loginBusiness = async (req, res) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      await logFailedLogin(req, login || "unknown", "business", {
        reason: "Missing login credentials",
      });

      return res.status(400).json({
        success: false,
        message: "Login and password are required",
      });
    }

    const loginValue = String(login).trim();

    const business = await Business.findOne({
      $or: [{ email: loginValue.toLowerCase() }, { mobile: loginValue }],
    });

    if (!business) {
      await logFailedLogin(req, loginValue, "business", {
        reason: "Business account not found",
      });

      return res.status(401).json({
        success: false,
        message: "Invalid email/mobile or password",
      });
    }

    const match = await bcrypt.compare(password, business.password);

    if (!match) {
      await logFailedLogin(req, business.email || loginValue, "business", {
        reason: "Invalid password",
      });

      return res.status(401).json({
        success: false,
        message: "Invalid email/mobile or password",
      });
    }

    const token = generateToken(business);

    // ==========================================
    // AUDIT: SUCCESSFUL BUSINESS LOGIN
    // ==========================================

    await logLogin(req, business, "business", {
      accountType: "business",
      businessId: String(business._id),
      email: business.email || "",
    });

    return res.status(200).json({
      success: true,
      message: "Business Login Successful",
      token,
      user: business,
    });
  } catch (error) {
    console.error("Business Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================
// Business Logout
// ======================================

exports.logoutBusiness = async (req, res) => {
  try {
    // authMiddleware should attach the logged-in user/business
    const authenticatedUser = req.user;

    let business = null;

    // Prefer ID from authenticated token
    const userId =
      authenticatedUser?._id ||
      authenticatedUser?.id ||
      authenticatedUser?.userId ||
      authenticatedUser?.businessId;

    if (userId) {
      business = await Business.findById(userId).select(
        "_id businessName ownerName email mobile role",
      );
    }

    // Fallback if middleware directly provides the business object
    if (!business && authenticatedUser?.email) {
      business = await Business.findOne({
        email: String(authenticatedUser.email).trim().toLowerCase(),
      }).select("_id businessName ownerName email mobile role");
    }

    // Audit logout even if the account cannot be loaded
    if (business) {
      await logLogout(req, business, "business", {
        accountType: "business",
        businessId: String(business._id),
        email: business.email || "",
      });
    } else {
      await logLogout(
        req,
        {
          _id: userId || null,
          name:
            authenticatedUser?.businessName ||
            authenticatedUser?.ownerName ||
            authenticatedUser?.name ||
            authenticatedUser?.email ||
            "Business",
          role: "business",
        },
        "business",
        {
          accountType: "business",
          businessId: userId ? String(userId) : "",
          email: authenticatedUser?.email || "",
        },
      );
    }

    return res.status(200).json({
      success: true,
      message: "Business Logout Successful",
    });
  } catch (error) {
    console.error("Business Logout Error:", error);

    // Logout should still succeed even if audit logging has an issue.
    return res.status(200).json({
      success: true,
      message: "Business Logout Successful",
    });
  }
};

// ======================================
// Business Forgot Password
// ======================================

exports.forgotPasswordBusiness = async (req, res) => {
  try {
    const { login } = req.body;

    if (!login) {
      return res.status(400).json({
        success: false,
        message: "Email or mobile is required",
      });
    }

    const normalizedLogin = String(login).trim();

    const business = await Business.findOne({
      $or: [
        {
          email: normalizedLogin.toLowerCase(),
        },
        {
          mobile: normalizedLogin,
        },
      ],
    });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    return res.json({
      success: true,
      message: "Account Found",
    });
  } catch (err) {
    console.error("Business Forgot Password Error:", err);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================
// Business Reset Password
// ======================================

exports.resetPasswordBusiness = async (req, res) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      return res.status(400).json({
        success: false,
        message: "Login and password are required",
      });
    }

    const normalizedLogin = String(login).trim();

    const business = await Business.findOne({
      $or: [
        {
          email: normalizedLogin.toLowerCase(),
        },
        {
          mobile: normalizedLogin,
        },
      ],
    });

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      });
    }

    business.password = await bcrypt.hash(password, 10);

    await business.save();

    return res.json({
      success: true,
      message: "Password Updated Successfully",
    });
  } catch (err) {
    console.error("Business Reset Password Error:", err);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================
// EXPORT
// ======================================

module.exports = {
  registerBusiness: exports.registerBusiness,
  loginBusiness: exports.loginBusiness,
  logoutBusiness: exports.logoutBusiness,
  forgotPasswordBusiness: exports.forgotPasswordBusiness,
  resetPasswordBusiness: exports.resetPasswordBusiness,
};
