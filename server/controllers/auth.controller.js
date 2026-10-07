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
        message: "Please enter your registered email.",
      });
    }

    // We are sending reset links through email,
    // so only email should be accepted here.
    const normalizedEmail = identity.toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found with this email address.",
      });
    }

    // --------------------------------------------------
    // Generate secure reset token
    // --------------------------------------------------

    const crypto = require("crypto");

    const resetToken = crypto.randomBytes(32).toString("hex");

    const hashedResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token valid for 15 minutes
    user.resetPasswordToken = hashedResetToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    // --------------------------------------------------
    // Reset URL
    // --------------------------------------------------

    const resetUrl = `http://localhost:3000/forgot-password/reset?token=${resetToken}`;

    // --------------------------------------------------
    // Email
    // --------------------------------------------------

    const emailHtml = `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 600px;
        margin: auto;
        padding: 30px;
        background: #f8fbf9;
      ">

        <div style="
          background: white;
          padding: 35px;
          border-radius: 16px;
          border: 1px solid #e5e7eb;
        ">

          <h1 style="
            color: #0B7A46;
            margin-bottom: 10px;
          ">
            BizConnect
          </h1>

          <h2 style="color:#101828;">
            Reset Your Password
          </h2>

          <p style="
            color:#667085;
            font-size:16px;
            line-height:1.6;
          ">
            We received a request to reset your BizConnect password.
          </p>

          <p style="
            color:#667085;
            font-size:16px;
            line-height:1.6;
          ">
            Click the button below to create a new password.
          </p>

          <div style="margin:30px 0;">
            <a
              href="${resetUrl}"
              style="
                display:inline-block;
                padding:14px 25px;
                background:#0B7A46;
                color:white;
                text-decoration:none;
                border-radius:10px;
                font-weight:bold;
              "
            >
              Reset Password
            </a>
          </div>

          <p style="
            color:#667085;
            font-size:14px;
          ">
            This password reset link will expire in
            <strong>15 minutes</strong>.
          </p>

          <p style="
            color:#667085;
            font-size:14px;
          ">
            If you did not request a password reset, you can safely ignore
            this email.
          </p>

          <hr style="
            border:none;
            border-top:1px solid #e5e7eb;
            margin:25px 0;
          ">

          <p style="
            color:#98A2B3;
            font-size:12px;
          ">
            © BizConnect. All rights reserved.
          </p>

        </div>
      </div>
    `;

    if (typeof sendEmail === "function") {
      await sendEmail(user.email, "Reset Your BizConnect Password", emailHtml);
    }

    return res.status(200).json({
      success: true,
      message: "Password reset link has been sent to your registered email.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send password reset email.",
    });
  }
};

// ======================================================
// RESET PASSWORD
// ======================================================

exports.resetPassword = async (req, res) => {
  try {
    const { token, password, newPassword } = req.body;

    const finalPassword = newPassword || password;

    if (!token || !finalPassword) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required.",
      });
    }

    // --------------------------------------------------
    // Password validation
    // --------------------------------------------------

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/;

    if (!passwordRegex.test(finalPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 6 characters, including uppercase, lowercase, number and special character.",
      });
    }

    // --------------------------------------------------
    // Hash token received from frontend
    // --------------------------------------------------

    const crypto = require("crypto");

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // --------------------------------------------------
    // Find user with valid, non-expired token
    // --------------------------------------------------

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message:
          "This password reset link is invalid or has expired. Please request a new one.",
      });
    }

    // --------------------------------------------------
    // Update password
    // --------------------------------------------------

    user.password = await bcrypt.hash(finalPassword, 10);

    // Remove token immediately after successful reset
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now login.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password.",
    });
  }
};
