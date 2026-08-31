const bcrypt = require("bcryptjs");

const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { validateRegister } = require("../validations/auth.validation");
const sendEmail = require("../utils/sendEmail");

const { logLogin, logLogout, logFailedLogin } = require("../utils/auditLogger");

// ======================================================
// REGISTER
// ======================================================

exports.register = async (req, res) => {
  try {
    const errors = validateRegister(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    const { fullName, email, mobile, password, role } = req.body;

    const normalizedEmail = String(email).trim().toLowerCase();

    // Never allow public admin registration
    if (String(role || "").toLowerCase() === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin registration is not allowed.",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { mobile }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email: normalizedEmail,
      mobile,
      password: hashedPassword,
      role: role || "customer",
    });

    console.log("Registered User:", user.email);

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Registration Successful",
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        profileImage: user.profileImage,
        isVerified: user.isVerified,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Register Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================================
// LOGIN
// ======================================================

exports.login = async (req, res) => {
  try {
    const { login, password, role } = req.body;

    console.log("=================================");
    console.log("LOGIN DEBUG");
    console.log("login:", login);
    console.log("password received:", !!password);
    console.log("role:", role);

    if (!login || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Login, password and role are required.",
      });
    }

    const rawLogin = String(login).trim();
    const normalizedLogin = rawLogin.toLowerCase();

    const user = await User.findOne({
      $or: [{ email: normalizedLogin }, { mobile: rawLogin }],
    });

    console.log("USER FOUND:", !!user);

    // --------------------------------------------------
    // USER NOT FOUND
    // --------------------------------------------------

    if (!user) {
      await logFailedLogin(req, normalizedLogin, role, {
        reason: "USER_NOT_FOUND",
      });

      return res.status(401).json({
        success: false,
        message: "Invalid email/mobile or password.",
      });
    }

    // --------------------------------------------------
    // ROLE CHECK
    // --------------------------------------------------

    const requestedRole = String(role).trim().toLowerCase();
    const actualRole = String(user.role || "customer")
      .trim()
      .toLowerCase();

    if (requestedRole && actualRole !== requestedRole) {
      await logFailedLogin(req, normalizedLogin, requestedRole, {
        reason: "ROLE_MISMATCH",
        actualRole,
      });

      return res.status(403).json({
        success: false,
        message: "Invalid account role.",
      });
    }

    // --------------------------------------------------
    // PASSWORD CHECK
    // --------------------------------------------------

    const passwordMatch = await bcrypt.compare(password, user.password);

    console.log("PASSWORD MATCH:", passwordMatch);

    if (!passwordMatch) {
      await logFailedLogin(req, normalizedLogin, actualRole, {
        reason: "INVALID_PASSWORD",
      });

      return res.status(401).json({
        success: false,
        message: "Invalid email/mobile or password.",
      });
    }

    // --------------------------------------------------
    // ACTIVE ACCOUNT CHECK
    // --------------------------------------------------

    if (user.isActive !== undefined && user.isActive === false) {
      await logFailedLogin(req, normalizedLogin, actualRole, {
        reason: "ACCOUNT_INACTIVE",
        userId: String(user._id),
      });

      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    // --------------------------------------------------
    // GENERATE TOKEN
    // --------------------------------------------------

    const token = generateToken(user);

    // --------------------------------------------------
    // LOGIN AUDIT
    // IMPORTANT:
    // Do not await authentication failure.
    // Audit logger itself is failure-safe.
    // --------------------------------------------------

    await logLogin(req, user, actualRole, {
      loginMethod: "password",
      loginIdentifier: normalizedLogin,
    });

    console.log("LOGIN SUCCESS:", user.email);

    return res.status(200).json({
      success: true,
      message: "Login Successful",
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        profileImage: user.profileImage,
        isVerified: user.isVerified,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================================
// LOGOUT
// ======================================================

exports.logout = async (req, res) => {
  try {
    const authenticatedUser = req.user;

    let user = null;

    const userId =
      authenticatedUser?._id ||
      authenticatedUser?.id ||
      authenticatedUser?.userId;

    if (userId) {
      user = await User.findById(userId).select(
        "_id fullName email mobile role",
      );
    }

    if (!user && authenticatedUser?.email) {
      user = await User.findOne({
        email: String(authenticatedUser.email).trim().toLowerCase(),
      }).select("_id fullName email mobile role");
    }

    if (user) {
      await logLogout(req, user, user.role || "customer", {
        accountType: "user",
        userId: String(user._id),
        email: user.email || "",
      });
    } else {
      await logLogout(
        req,
        {
          _id: userId || null,
          name:
            authenticatedUser?.fullName ||
            authenticatedUser?.name ||
            authenticatedUser?.email ||
            "User",
          role: authenticatedUser?.role || "customer",
        },
        authenticatedUser?.role || "customer",
        {
          accountType: "user",
          userId: userId ? String(userId) : "",
          email: authenticatedUser?.email || "",
        },
      );
    }

    return res.status(200).json({
      success: true,
      message: "Logout Successful",
    });
  } catch (error) {
    console.error("Logout Error:", error);

    // Never prevent logout because audit logging failed.
    return res.status(200).json({
      success: true,
      message: "Logout Successful",
    });
  }
};

// ======================================================
// FORGOT PASSWORD
// ======================================================

exports.forgotPassword = async (req, res) => {
  try {
    const { email, login } = req.body;

    const identity = String(login || email || "").trim();

    if (!identity) {
      return res.status(400).json({
        success: false,
        message: "Email or mobile is required.",
      });
    }

    const normalized = identity.toLowerCase();

    const user = await User.findOne({
      $or: [{ email: normalized }, { mobile: identity }],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    /*
     * Keep compatibility with your existing sendEmail
     * utility without changing the rest of the project.
     */

    if (typeof sendEmail === "function") {
      try {
        await sendEmail(
          user.email,
          "BizConnect Password Reset",
          "Your password reset request was received.",
        );
      } catch (emailError) {
        console.error("Forgot password email error:", emailError.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Password reset request processed successfully.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// ======================================================
// RESET PASSWORD
// ======================================================

exports.resetPassword = async (req, res) => {
  try {
    const { email, login, password, newPassword } = req.body;

    const identity = String(login || email || "").trim();

    const finalPassword = newPassword || password;

    if (!identity || !finalPassword) {
      return res.status(400).json({
        success: false,
        message: "Email/mobile and new password are required.",
      });
    }

    if (String(finalPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters.",
      });
    }

    const normalized = identity.toLowerCase();

    const user = await User.findOne({
      $or: [{ email: normalized }, { mobile: identity }],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.password = await bcrypt.hash(finalPassword, 10);

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password Updated Successfully",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
