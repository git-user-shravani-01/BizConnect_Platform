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
// Helper Functions
// ======================================

const normalizeString = (value) => {
  if (value === undefined || value === null) {
    return "";
  }

  return String(value).trim();
};

// ======================================
// Indian Mobile
// ======================================

const isValidIndianMobile = (mobile) => {
  return /^[7-9]\d{9}$/.test(normalizeString(mobile));
};

// ======================================
// Indian Pincode
// ======================================

const isValidIndianPincode = (pincode) => {
  return /^[1-9]\d{5}$/.test(normalizeString(pincode));
};

// ======================================
// GST
// ======================================

const isValidGST = (gst) => {
  if (!gst) {
    return true;
  }

  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i.test(
    normalizeString(gst).toUpperCase(),
  );
};

// ======================================
// PAN
// ======================================

const isValidPAN = (pan) => {
  if (!pan) {
    return true;
  }

  return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(normalizeString(pan).toUpperCase());
};

// ======================================
// Business Registration Number
// ======================================

const isValidRegistrationNumber = (registrationNumber) => {
  if (!registrationNumber) {
    return true;
  }

  return /^[A-Z0-9][A-Z0-9\-\/]{3,29}$/i.test(
    normalizeString(registrationNumber),
  );
};

// ======================================
// PASSWORD VALIDATION
// ======================================
//
// Required:
// - Minimum 8 characters
// - At least 1 uppercase letter
// - At least 1 lowercase letter
// - At least 1 number
// - At least 1 @ symbol
//
// Example:
// Password@1
//
// ======================================

const isValidBusinessPassword = (password) => {
  if (!password) {
    return false;
  }

  const value = String(password);

  return (
    value.length >= 8 &&
    /[A-Z]/.test(value) &&
    /[a-z]/.test(value) &&
    /[0-9]/.test(value) &&
    /@/.test(value)
  );
};

// ======================================
// Terms
// ======================================

const isTermsAccepted = (value) => {
  return value === true || value === "true" || value === "1" || value === "on";
};

// ======================================
// BUSINESS REGISTRATION
// ======================================

exports.registerBusiness = async (req, res) => {
  try {
    // ======================================
    // Existing Validation
    // ======================================

    const errors = validateBusinessRegister(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    // ======================================
    // Read Form Data
    // ======================================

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
      confirmPassword,
      termsAccepted,
    } = req.body;

    // ======================================
    // Normalize Values
    // ======================================

    const normalizedBusinessName = normalizeString(businessName);
    const normalizedOwnerName = normalizeString(ownerName);

    const normalizedEmail = normalizeString(email).toLowerCase();
    const normalizedMobile = normalizeString(mobile);

    const normalizedCategory = normalizeString(category);
    const normalizedSubCategory = normalizeString(subCategory);

    const normalizedBusinessType = normalizeString(businessType);

    const normalizedGST = normalizeString(gstNumber).toUpperCase();

    const normalizedPAN = normalizeString(panNumber).toUpperCase();

    const normalizedRegistrationNumber = normalizeString(registrationNumber);

    const normalizedCity = normalizeString(city);
    const normalizedState = normalizeString(state);
    const normalizedPincode = normalizeString(pincode);

    // ======================================
    // Validation Errors
    // ======================================

    const validationErrors = [];

    // ======================================
    // Required Fields
    // ======================================

    if (!normalizedBusinessName) {
      validationErrors.push("Business Name is required.");
    }

    if (!normalizedOwnerName) {
      validationErrors.push("Owner Name is required.");
    }

    if (!normalizedEmail) {
      validationErrors.push("Business Email is required.");
    }

    if (!normalizedMobile) {
      validationErrors.push("Business Mobile is required.");
    }

    if (!normalizedCategory) {
      validationErrors.push("Business Category is required.");
    }

    if (!normalizedSubCategory) {
      validationErrors.push("Sub Category is required.");
    }

    if (!normalizedBusinessType) {
      validationErrors.push("Business Type is required.");
    }

    if (!normalizedCity) {
      validationErrors.push("City is required.");
    }

    if (!normalizedState) {
      validationErrors.push("State is required.");
    }

    if (!normalizedPincode) {
      validationErrors.push("Pincode is required.");
    }

    // ======================================
    // Mobile Validation
    // ======================================

    if (!isValidIndianMobile(normalizedMobile)) {
      validationErrors.push(
        "Business Mobile must contain exactly 10 digits and start with 7, 8 or 9.",
      );
    }

    // ======================================
    // Pincode Validation
    // ======================================

    if (normalizedPincode && !isValidIndianPincode(normalizedPincode)) {
      validationErrors.push(
        "Pincode must contain exactly 6 digits and cannot start with 0.",
      );
    }

    // ======================================
    // GST Validation
    // ======================================

    if (normalizedGST && !isValidGST(normalizedGST)) {
      validationErrors.push("Enter a valid GST Number.");
    }

    // ======================================
    // PAN Validation
    // ======================================

    if (normalizedPAN && !isValidPAN(normalizedPAN)) {
      validationErrors.push("Enter a valid PAN Number.");
    }

    // ======================================
    // Business Registration Number
    // ======================================

    if (
      normalizedRegistrationNumber &&
      !isValidRegistrationNumber(normalizedRegistrationNumber)
    ) {
      validationErrors.push(
        "Business Registration Number must contain 4 to 30 valid characters.",
      );
    }

    // ======================================
    // PASSWORD
    // ======================================

    if (!isValidBusinessPassword(password)) {
      validationErrors.push(
        "Password must contain at least 8 characters, one capital letter, one lowercase letter, one number, and one @ symbol.",
      );
    }

    // ======================================
    // CONFIRM PASSWORD
    // ======================================

    if (!confirmPassword) {
      validationErrors.push("Confirm Password is required.");
    } else if (password !== confirmPassword) {
      validationErrors.push("Passwords do not match.");
    }

    // ======================================
    // TERMS
    // ======================================

    if (!isTermsAccepted(termsAccepted)) {
      validationErrors.push(
        "You must agree to the Terms of Service and Privacy Policy.",
      );
    }

    // ======================================
    // Stop If Validation Failed
    // ======================================

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Please correct the highlighted registration details.",
        errors: validationErrors,
      });
    }

    // ======================================
    // Duplicate Email / Mobile
    // ======================================

    const existingBusiness = await Business.findOne({
      $or: [
        {
          email: normalizedEmail,
        },
        {
          mobile: normalizedMobile,
        },
      ],
    });

    if (existingBusiness) {
      let message = "Business already registered.";

      if (existingBusiness.email === normalizedEmail) {
        message = "Business email is already registered.";
      } else if (existingBusiness.mobile === normalizedMobile) {
        message = "Business mobile number is already registered.";
      }

      return res.status(400).json({
        success: false,
        message,
      });
    }

    // ======================================
    // Password Hash
    // ======================================

    const hashedPassword = await bcrypt.hash(password, 10);

    // ======================================
    // Generate Slug
    // ======================================

    let slug = slugify(normalizedBusinessName, {
      lower: true,
      strict: true,
      trim: true,
    });

    if (!slug) {
      slug = `business-${Date.now()}`;
    }

    // ======================================
    // Logo Upload
    // ======================================

    let logoUrl = "";
    let bannerUrl = "";

    if (req.files?.logo?.[0]) {
      const logoResult = await uploadToCloudinary(
        req.files.logo[0],
        "bizconnect/businesses/logos",
      );

      logoUrl = logoResult.secure_url || logoResult.url || "";
    }

    // ======================================
    // Banner Upload
    // ======================================

    if (req.files?.banner?.[0]) {
      const bannerResult = await uploadToCloudinary(
        req.files.banner[0],
        "bizconnect/businesses/banners",
      );

      bannerUrl = bannerResult.secure_url || bannerResult.url || "";
    }

    // ======================================
    // Create Business
    // ======================================

    const business = await Business.create({
      businessName: normalizedBusinessName,

      ownerName: normalizedOwnerName,

      email: normalizedEmail,

      mobile: normalizedMobile,

      category: normalizedCategory,

      subCategory: normalizedSubCategory,

      businessType: normalizedBusinessType,

      yearEstablished: normalizeString(yearEstablished),

      employees: normalizeString(employees),

      gstNumber: normalizedGST,

      panNumber: normalizedPAN,

      registrationNumber: normalizedRegistrationNumber,

      description: normalizeString(description),

      addressLine1: normalizeString(addressLine1),

      addressLine2: normalizeString(addressLine2),

      city: normalizedCity,

      state: normalizedState,

      pincode: normalizedPincode,

      logo: logoUrl,

      banner: bannerUrl,

      password: hashedPassword,

      role: "business",

      slug,
    });

    // ======================================
    // Generate Token
    // ======================================

    const token = generateToken(business);

    // ======================================
    // Success
    // ======================================

    return res.status(201).json({
      success: true,
      message: "Business Registered Successfully",
      token,
      business,
    });
  } catch (error) {
    console.error("============== BUSINESS REGISTRATION ERROR ==============");

    console.error(error);
    console.error(error.message);
    console.error(error.stack);

    console.error(
      "===========================================================",
    );

    return res.status(500).json({
      success: false,
      message: error.message || "Business registration failed.",
    });
  }
};

// ======================================
// BUSINESS LOGIN
// ======================================

exports.loginBusiness = async (req, res) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      return res.status(400).json({
        success: false,
        message: "Email/mobile and password are required.",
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
      return res.status(401).json({
        success: false,
        message: "Invalid email/mobile or password.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, business.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email/mobile or password.",
      });
    }

    const token = generateToken(business);

    try {
      await logLogin(req, "business", {
        accountType: "business",
        businessId: String(business._id),
        email: business.email,
      });
    } catch (auditError) {
      console.error("Business Login Audit Error:", auditError);
    }

    return res.status(200).json({
      success: true,
      message: "Business Login Successful",
      token,
      business,
    });
  } catch (error) {
    console.error("Business Login Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Business login failed.",
    });
  }
};

// ======================================
// BUSINESS LOGOUT
// ======================================

exports.logoutBusiness = async (req, res) => {
  try {
    const authenticatedUser = req.user;

    const userId = authenticatedUser?._id || authenticatedUser?.id;

    try {
      await logLogout(req, "business", {
        accountType: "business",
        businessId: userId ? String(userId) : "",
        email: authenticatedUser?.email || "",
      });
    } catch (auditError) {
      console.error("Business Logout Audit Error:", auditError);
    }

    return res.status(200).json({
      success: true,
      message: "Business Logout Successful",
    });
  } catch (error) {
    console.error("Business Logout Error:", error);

    return res.status(200).json({
      success: true,
      message: "Business Logout Successful",
    });
  }
};

// ======================================
// BUSINESS FORGOT PASSWORD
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
  } catch (error) {
    console.error("Business Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================
// BUSINESS RESET PASSWORD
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

    // ======================================
    // Same password rule as registration
    // ======================================

    if (!isValidBusinessPassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters, one capital letter, one lowercase letter, one number, and one @ symbol.",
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
  } catch (error) {
    console.error("Business Reset Password Error:", error);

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
