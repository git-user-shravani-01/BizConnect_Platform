"use client";

import { useState } from "react";
import { forgotPassword } from "@/services/authService";
import "./ForgotPasswordCard.css";
import Image from "next/image";

import {
  FiMail,
  FiPhone,
  FiSend,
  FiShield,
  FiArrowRight,
} from "react-icons/fi";

export default function ForgotPasswordCard() {
  const [login, setLogin] = useState("");

  const handleForgotPassword = async () => {
    if (!login.trim()) {
      alert("Please enter your registered email or mobile number.");
      return;
    }

    const result = await forgotPassword({
      login,
      role: "business",
    });

    alert(result.message);
  };

  return (
    <div className="fp-card">
      <div className="fp-badge">BUSINESS ACCOUNT</div>

      <h2>Business Password Recovery</h2>

      <p className="fp-description">
        Enter your registered business email or mobile number to securely
        recover your business account.
      </p>

      <div className="fp-image">
        <Image
          src="/images/auth/forgot-password-business.jpg"
          alt="Business Forgot Password"
          width={360}
          height={260}
          priority
        />
      </div>

      {/* Email / Mobile Reset */}

      <div className="reset-box">
        <h3>Recover using Business Email or Mobile</h3>

        <p>
          Enter your registered business email or mobile number and we'll send
          you a secure password reset link.
        </p>

        <div className="input-box">
          <FiMail />

          <input
            type="text"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            placeholder="Business Email or Mobile"
          />
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={handleForgotPassword}
        >
          Send Reset Link
          <FiSend />
        </button>
      </div>

      <div className="divider">
        <span>or</span>
      </div>

      {/* OTP */}

      <div className="reset-box">
        <h3>Recover using Mobile OTP</h3>

        <p>
          Receive a One-Time Password on your registered business mobile number.
        </p>

        <div className="input-box">
          <FiPhone />

          <input type="text" placeholder="Registered business mobile" />
        </div>

        <button type="button" className="outline-btn">
          Send OTP
        </button>
      </div>

      {/* Support */}

      <div className="support-box">
        <div className="support-icon">
          <FiShield />
        </div>

        <div>
          <h4>Need Business Support?</h4>

          <p>
            Our Business Support Team will help you recover access to your
            business dashboard.
          </p>

          <button type="button" className="support-btn">
            Contact Business Support
            <FiArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
