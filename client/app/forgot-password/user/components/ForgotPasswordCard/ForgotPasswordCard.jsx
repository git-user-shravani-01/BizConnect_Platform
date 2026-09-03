"use client";

import { useState } from "react";
import Image from "next/image";

import "./ForgotPasswordCard.css";

import { FiMail, FiPhone, FiShield, FiArrowRight } from "react-icons/fi";

import { forgotPassword } from "@/services/authService";

import { auth } from "@/lib/firebase";
import { signInWithPhoneNumber } from "firebase/auth";
import InitRecaptcha from "@/components/auth/InitRecaptcha";

export default function ForgotPasswordCard() {
  const [login, setLogin] = useState("");
  const [mobile, setMobile] = useState("");

  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  // ===============================
  // Forgot Password Link
  // ===============================

  const handleForgotPassword = async () => {
    if (!login.trim()) {
      alert("Please enter your email or mobile.");
      return;
    }

    setLoading(true);

    const result = await forgotPassword({
      login,
      role: "customer",
    });

    setLoading(false);

    alert(result.message);
  };

  // ===============================
  // Send OTP
  // ===============================

  const handleSendOTP = async () => {
    try {
      if (!mobile.trim()) {
        alert("Enter Mobile Number");
        return;
      }

      setOtpLoading(true);

      const appVerifier = window.recaptchaVerifier;

      const confirmationResult = await signInWithPhoneNumber(
        auth,
        `+91${mobile}`,
        appVerifier,
      );

      window.confirmationResult = confirmationResult;

      alert("OTP Sent Successfully");

      setOtpLoading(false);

      // NEXT STEP
      // router.push("/verify-otp");
    } catch (error) {
      console.error(error);

      alert(error.message);

      setOtpLoading(false);
    }
  };

  return (
    <div className="forgot-password-card">
      <InitRecaptcha />

      {/* Hidden Recaptcha */}

      <div id="recaptcha-container"></div>

      {/* Badge */}

      <div className="fp-badge">USER ACCOUNT</div>

      {/* Heading */}

      <h2>Forgot Password?</h2>

      <p className="fp-description">
        Don't worry! It happens. Enter your registered email or phone number and
        we'll send you instructions to reset your password.
      </p>

      {/* Image */}

      <div className="fp-image">
        <Image
          src="/images/auth/forgot-password-user.jpg"
          alt="Forgot Password"
          width={360}
          height={260}
          priority
          style={{
            width: "100%",
            height: "auto",
          }}
        />
      </div>

      {/* Email Reset */}

      <div className="reset-box">
        <h3>Reset via Email or Phone</h3>

        <p>
          Enter your registered email address or phone number and we'll send you
          a password reset link.
        </p>

        <div className="input-box">
          <FiMail />

          <input
            type="text"
            placeholder="Enter Email or Mobile"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
          />
        </div>

        <button
          className="primary-btn"
          onClick={handleForgotPassword}
          disabled={loading}
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </div>

      {/* Divider */}

      <div className="divider">
        <span>or</span>
      </div>

      {/* OTP */}

      <div className="reset-box">
        <h3>Reset via OTP</h3>

        <p>
          We will send a One-Time Password to your registered mobile number.
        </p>

        <div className="input-box">
          <FiPhone />

          <input
            type="text"
            placeholder="Enter Registered Mobile Number"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
          />
        </div>

        <button
          className="outline-btn"
          onClick={handleSendOTP}
          disabled={otpLoading}
        >
          {otpLoading ? "Sending..." : "Send OTP"}
        </button>
      </div>

      {/* Support */}

      <div className="support-box">
        <div className="support-icon">
          <FiShield />
        </div>

        <div>
          <h4>Still having trouble?</h4>

          <p>
            Contact our support team and we'll help you recover your account.
          </p>

          <button className="support-btn">
            Contact Support
            <FiArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
