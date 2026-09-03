"use client";

import "./LoginCard.css";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login } from "@/services/authService";

import {
  FiUser,
  FiBriefcase,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiUserPlus,
} from "react-icons/fi";

import { FcGoogle } from "react-icons/fc";
import { FaFacebookF, FaApple } from "react-icons/fa";

export default function LoginCard() {
  const [activeTab, setActiveTab] = useState("user");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const [formData, setFormData] = useState({
    login: "",
    password: "",
  });

  // =====================================================
  // CHANGE INPUT
  // =====================================================

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // =====================================================
  // DETERMINE LOGIN ROLE
  // =====================================================

  const getLoginRole = () => {
    const loginValue = formData.login.trim().toLowerCase();

    /*
     * BizConnect has ONE ADMIN ACCOUNT.
     *
     * Admin logs in through the normal User Login tab.
     *
     * IMPORTANT:
     * The password is NOT checked here.
     * The backend/MongoDB remains responsible for password
     * verification.
     */

    if (activeTab === "user" && loginValue === "admin@bizconnect.com") {
      return "admin";
    }

    if (activeTab === "business") {
      return "business";
    }

    return "customer";
  };

  // =====================================================
  // LOGIN
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.login.trim() || !formData.password) {
      alert("Please enter your email/phone and password.");
      return;
    }

    setLoading(true);

    try {
      const loginRole = getLoginRole();

      console.log("=================================");
      console.log("BIZCONNECT LOGIN");
      console.log("Login:", formData.login.trim());
      console.log("Login Role:", loginRole);
      console.log("=================================");

      // =================================================
      // CALL BACKEND LOGIN API
      // =================================================

      const result = await login({
        login: formData.login.trim(),
        password: formData.password,
        role: loginRole,
      });

      console.log("Login API Response:", result);

      // =================================================
      // LOGIN FAILED
      // =================================================

      if (!result?.success) {
        alert(result?.message || "Login failed.");
        return;
      }

      // =================================================
      // SAVE TOKEN
      // =================================================

      if (result.token) {
        localStorage.setItem("token", result.token);
      }

      // =================================================
      // SAVE USER
      // =================================================

      if (result.user) {
        localStorage.setItem("user", JSON.stringify(result.user));
      }

      // =================================================
      // GET ACTUAL ROLE FROM BACKEND
      // =================================================

      const userRole = String(
        result?.user?.role || loginRole || "",
      ).toLowerCase();

      console.log("Authenticated User Role:", userRole);

      // =================================================
      // ADMIN LOGIN
      // =================================================

      if (userRole === "admin") {
        console.log("ADMIN LOGIN SUCCESS");
        console.log("Redirecting to /admin/dashboard");

        router.replace("/admin/dashboard");
        return;
      }

      // =================================================
      // BUSINESS LOGIN
      // =================================================

      if (userRole === "business") {
        console.log("BUSINESS LOGIN SUCCESS");
        console.log("Redirecting to /business/dashboard");

        router.replace("/business/dashboard");
        return;
      }

      // =================================================
      // CUSTOMER LOGIN
      // =================================================

      if (userRole === "customer") {
        console.log("CUSTOMER LOGIN SUCCESS");
        console.log("Redirecting to /user/profile");

        router.replace("/user/profile");
        return;
      }

      // =================================================
      // INTERNAL USER
      // =================================================

      if (userRole === "internal") {
        console.log("INTERNAL USER LOGIN SUCCESS");

        router.replace("/internal/dashboard");
        return;
      }

      // =================================================
      // UNKNOWN ROLE
      // =================================================

      console.error("Unknown user role:", userRole);

      alert("Login successful, but your account role is not recognized.");
    } catch (error) {
      console.error("Login submit error:", error);

      alert(
        error?.message ||
          "Unable to login. Please check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <form className="login-card" onSubmit={handleSubmit}>
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="login-header">
        <h2>{activeTab === "user" ? "Welcome Back!" : "Business Login"}</h2>

        <p>
          {activeTab === "user"
            ? "Login to continue to your account"
            : "Login to manage your business account"}
        </p>
      </div>

      {/* =================================================
          LOGIN TABS
      ================================================= */}

      <div className="login-tabs">
        <button
          type="button"
          className={activeTab === "user" ? "active" : ""}
          onClick={() => setActiveTab("user")}
        >
          <FiUser />
          User Login
        </button>

        <button
          type="button"
          className={activeTab === "business" ? "active" : ""}
          onClick={() => setActiveTab("business")}
        >
          <FiBriefcase />
          Business Login
        </button>
      </div>

      {/* =================================================
          EMAIL / PHONE
      ================================================= */}

      <div className="form-group">
        <label>Phone Number / Email</label>

        <div className="input-box">
          <FiUser />

          <input
            type="text"
            name="login"
            value={formData.login}
            onChange={handleChange}
            placeholder="Enter phone number or email"
            autoComplete="username"
          />
        </div>
      </div>

      {/* =================================================
          PASSWORD
      ================================================= */}

      <div className="form-group">
        <div className="password-head">
          <label>Password</label>

          <Link
            href={
              activeTab === "user"
                ? "/forgot-password/user"
                : "/forgot-password/business"
            }
          >
            Forgot Password?
          </Link>
        </div>

        <div className="input-box">
          <FiLock />

          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            autoComplete="current-password"
          />

          <button
            type="button"
            className="eye-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
      </div>

      {/* =================================================
          REMEMBER / OTP
      ================================================= */}

      <div className="login-options">
        <label className="remember">
          <input type="checkbox" />
          Remember me
        </label>

        <Link
          href={
            activeTab === "user"
              ? "/forgot-password/user"
              : "/forgot-password/business"
          }
          className="forgot"
        >
          Login with OTP
        </Link>
      </div>

      {/* =================================================
          LOGIN BUTTON
      ================================================= */}

      <button className="login-btn" type="submit" disabled={loading}>
        <span>
          {loading
            ? "Please wait..."
            : activeTab === "user"
              ? "Login"
              : "Business Login"}
        </span>

        <FiArrowRight />
      </button>

      {/* =================================================
          DIVIDER
      ================================================= */}

      <div className="divider">
        <span>or continue with</span>
      </div>

      {/* =================================================
          SOCIAL LOGIN
      ================================================= */}

      <div className="social-login">
        <button type="button">
          <FcGoogle />
          Google
        </button>

        <button type="button">
          <FaFacebookF color="#1877F2" />
          Facebook
        </button>

        <button type="button">
          <FaApple />
          Apple
        </button>
      </div>

      {/* =================================================
          REGISTER
      ================================================= */}

      <div className="signup-card">
        <h4>
          {activeTab === "user"
            ? "New to BizConnect India?"
            : "New Business on BizConnect?"}
        </h4>

        <p>
          {activeTab === "user"
            ? "Create an account to explore thousands of businesses and services."
            : "Register your business and start reaching thousands of customers."}
        </p>

        <button type="button" className="signup-btn">
          <FiUserPlus />

          {activeTab === "user" ? "Create New Account" : "Register Business"}
        </button>
      </div>

      {/* =================================================
          TERMS
      ================================================= */}

      <div className="terms">
        By continuing, you agree to our
        <br />
        <Link href="/terms">Terms of Service</Link> and{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>
      </div>
    </form>
  );
}
