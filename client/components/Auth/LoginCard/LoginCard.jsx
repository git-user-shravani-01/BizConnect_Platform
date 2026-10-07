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
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("user");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    login: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const getLoginRole = () => {
    const loginValue = formData.login.trim().toLowerCase();

    // Admin logs in through User Login
    if (activeTab === "user" && loginValue === "admin@bizconnect.com") {
      return "admin";
    }

    // Business login
    if (activeTab === "business") {
      return "business";
    }

    // Normal user
    return "customer";
  };

  /*
   * Save ALL possible authentication response formats.
   *
   * Business backend may return:
   * result.user
   * result.business
   * result.data.user
   * result.data.business
   *
   * We normalize everything into localStorage "user".
   */
  const saveAuthentication = (result, requestedRole) => {
    if (typeof window === "undefined") {
      return null;
    }

    const token =
      result?.token ||
      result?.accessToken ||
      result?.data?.token ||
      result?.data?.accessToken ||
      null;

    const rawUser =
      result?.user ||
      result?.business ||
      result?.data?.user ||
      result?.data?.business ||
      result?.data ||
      null;

    if (token) {
      localStorage.setItem("token", token);
      localStorage.setItem("accessToken", token);

      if (requestedRole === "business") {
        localStorage.setItem("businessToken", token);
      }
    }

    if (!rawUser) {
      console.error("LOGIN: No user/business object returned:", result);
      return null;
    }

    /*
     * Make sure role always exists.
     */
    const normalizedUser = {
      ...rawUser,
      role:
        rawUser?.role || result?.role || result?.data?.role || requestedRole,
    };

    localStorage.setItem("user", JSON.stringify(normalizedUser));

    localStorage.setItem("currentUser", JSON.stringify(normalizedUser));

    /*
     * Tell Navbar immediately that authentication changed.
     */
    window.dispatchEvent(new Event("bizconnect:auth-changed"));

    console.log("AUTHENTICATION SAVED:", normalizedUser);

    return normalizedUser;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const loginValue = formData.login.trim();

    if (!loginValue || !formData.password) {
      alert("Please enter your email/phone and password.");
      return;
    }

    setLoading(true);

    try {
      const loginRole = getLoginRole();

      console.log("=================================");
      console.log("BIZCONNECT LOGIN");
      console.log("Login:", loginValue);
      console.log("Requested Role:", loginRole);
      console.log("=================================");

      const result = await login({
        login: loginValue,
        password: formData.password,
        role: loginRole,
      });

      console.log("LOGIN API RESPONSE:", result);

      if (!result?.success) {
        alert(result?.message || "Login failed.");
        return;
      }

      /*
       * Save authentication FIRST.
       */
      const loggedInUser = saveAuthentication(result, loginRole);

      /*
       * Determine final role.
       */
      const userRole = String(
        loggedInUser?.role ||
          result?.user?.role ||
          result?.business?.role ||
          result?.role ||
          loginRole ||
          "",
      ).toLowerCase();

      console.log("AUTHENTICATED ROLE:", userRole);

      /*
       * IMPORTANT:
       *
       * EVERY LOGIN GOES TO HOMEPAGE FIRST.
       *
       * The Navbar will then show the correct
       * Dashboard button.
       */
      console.log("LOGIN SUCCESS → REDIRECTING TO HOMEPAGE");

      router.replace("/");
    } catch (error) {
      console.error("LOGIN SUBMIT ERROR:", error);

      alert(
        error?.message ||
          "Unable to login. Please check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="login-card" onSubmit={handleSubmit}>
      <div className="login-header">
        <h2>{activeTab === "user" ? "Welcome Back!" : "Business Login"}</h2>

        <p>
          {activeTab === "user"
            ? "Login to continue to your account"
            : "Login to manage your business account"}
        </p>
      </div>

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

      <div className="form-group">
        <label>Phone Number / Email</label>

        <div className="input-box">
          <FiUser />

          <input
            type="text"
            name="login"
            value={formData.login}
            onChange={handleChange}
            placeholder="Enter your Email Id"
            autoComplete="username"
          />
        </div>
      </div>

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
            onClick={() => setShowPassword((previous) => !previous)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
      </div>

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

      <div className="divider">
        <span>or continue with</span>
      </div>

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

        <button
          type="button"
          className="signup-btn"
          onClick={() =>
            router.push(
              activeTab === "user" ? "/register/user" : "/register/business",
            )
          }
        >
          <FiUserPlus />

          {activeTab === "user" ? "Create New Account" : "Register Business"}
        </button>
      </div>

      <div className="terms">
        By continuing, you agree to our
        <br />
        <Link href="/terms-conditions">Terms of Service</Link> and{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>
      </div>
    </form>
  );
}
