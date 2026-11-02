"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  FiLock,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiXCircle,
  FiArrowRight,
} from "react-icons/fi";

import { resetPassword } from "@/services/authService";

import "./page.css";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const passwordRules = {
    length: password.length >= 6,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const passwordValid = Object.values(passwordRules).every(Boolean);
  const passwordsMatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!token) {
      setError(
        "This password reset link is invalid. Please request a new reset link.",
      );
      return;
    }

    if (!passwordValid) {
      setError(
        "Password must contain at least 6 characters, including uppercase, lowercase, number and special character.",
      );
      return;
    }

    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await resetPassword({
        token,
        password,
        role: "customer",
      });

      if (response?.success) {
        setSuccess(true);
      } else {
        setError(
          response?.message ||
            "Unable to reset your password. Please request a new link.",
        );
      }
    } catch (err) {
      console.error("Reset Password Error:", err);

      setError(
        err?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <main className="reset-page">
        <div className="reset-card success-card">
          <div className="success-icon">
            <FiCheckCircle />
          </div>

          <div className="reset-badge">PASSWORD UPDATED</div>

          <h1>Password Reset Successful</h1>

          <p>
            Your BizConnect password has been successfully updated.
            You can now log in using your new password.
          </p>

          <button
            type="button"
            className="reset-btn"
            onClick={() => router.push("/login")}
          >
            Go to Login
            <FiArrowRight />
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="reset-page">
      <div className="reset-card">
        <div className="reset-logo">BizConnect</div>

        <div className="reset-badge">SECURE PASSWORD RESET</div>

        <h1>Create New Password</h1>

        <p className="reset-description">
          Create a strong new password for your BizConnect account.
        </p>

        {!token && (
          <div className="error-box">
            <FiXCircle />
            <span>
              This reset link is missing or invalid. Please request
              a new password reset link.
            </span>
          </div>
        )}

        {error && (
          <div className="error-box">
            <FiXCircle />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Password */}

          <div className="reset-form-group">
            <label>New Password</label>

            <div className="reset-input">
              <FiLock />

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                autoComplete="new-password"
              />

              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          {/* Password Requirements */}

          <div className="password-rules">
            <h3>Password Requirements</h3>

            <PasswordRule
              valid={passwordRules.length}
              text="At least 6 characters"
            />

            <PasswordRule
              valid={passwordRules.uppercase}
              text="At least one uppercase letter"
            />

            <PasswordRule
              valid={passwordRules.lowercase}
              text="At least one lowercase letter"
            />

            <PasswordRule
              valid={passwordRules.number}
              text="At least one number"
            />

            <PasswordRule
              valid={passwordRules.special}
              text="At least one special character"
            />
          </div>

          {/* Confirm Password */}

          <div className="reset-form-group">
            <label>Confirm New Password</label>

            <div className="reset-input">
              <FiLock />

              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                autoComplete="new-password"
              />

              <button
                type="button"
                className="eye-button"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            {confirmPassword && (
              <div
                className={
                  passwordsMatch
                    ? "match-message success-message"
                    : "match-message"
                }
              >
                {passwordsMatch
                  ? "Passwords match"
                  : "Passwords do not match"}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="reset-btn"
            disabled={loading || !token}
          >
            {loading ? "Updating Password..." : "Reset Password"}
            {!loading && <FiArrowRight />}
          </button>
        </form>

        <div className="back-login">
          <Link href="/login">â† Back to Login</Link>
        </div>

        <div className="security-note">
          <FiLock />

          <span>
            Your password is securely encrypted and your reset
            link expires after 15 minutes.
          </span>
        </div>
      </div>
    </main>
  );
}

function PasswordRule({ valid, text }) {
  return (
    <div className={valid ? "password-rule valid" : "password-rule"}>
      {valid ? <FiCheckCircle /> : <FiXCircle />}
      <span>{text}</span>
    </div>
  );
}
export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="reset-page">
          <div className="reset-card">Loading...</div>
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
