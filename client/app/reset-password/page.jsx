"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  FiLock,
  FiEye,
  FiEyeOff,
  FiCheckCircle,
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
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const passwordRules = useMemo(
    () => ({
      length: password.length >= 6,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    }),
    [password],
  );

  const passwordValid =
    passwordRules.length &&
    passwordRules.uppercase &&
    passwordRules.lowercase &&
    passwordRules.number &&
    passwordRules.special;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!token) {
      setError("This password reset link is invalid or missing.");
      return;
    }

    if (!passwordValid) {
      setError(
        "Password must contain at least 6 characters, one uppercase letter, one lowercase letter, one number and one special symbol.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    try {
      setLoading(true);

      const result = await resetPassword({
        token,
        password,
        role: "customer",
      });

      if (!result?.success) {
        throw new Error(result?.message || "Unable to reset your password.");
      }

      setMessage("Your password has been reset successfully.");

      setTimeout(() => {
        router.push("/login");
      }, 1800);
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="reset-password-page">
      <div className="reset-password-card">
        <div className="reset-icon">
          <FiLock />
        </div>

        <div className="reset-badge">ACCOUNT SECURITY</div>

        <h1>Reset Your Password</h1>

        <p className="reset-description">
          Create a new password for your BizConnect account. Make sure your
          password meets all the security requirements.
        </p>

        {!token && (
          <div className="reset-error">
            This reset link is invalid or missing.
          </div>
        )}

        {error && <div className="reset-error">{error}</div>}

        {message && (
          <div className="reset-success">
            <FiCheckCircle />
            <span>{message}</span>
          </div>
        )}

        {token && !message && (
          <form onSubmit={handleSubmit}>
            {/* New Password */}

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
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            {/* Password Requirements */}

            <div className="password-rules">
              <h3>Password must contain:</h3>

              <p className={passwordRules.length ? "valid" : ""}>
                <FiCheckCircle />
                At least 6 characters
              </p>

              <p className={passwordRules.uppercase ? "valid" : ""}>
                <FiCheckCircle />
                One uppercase letter
              </p>

              <p className={passwordRules.lowercase ? "valid" : ""}>
                <FiCheckCircle />
                One lowercase letter
              </p>

              <p className={passwordRules.number ? "valid" : ""}>
                <FiCheckCircle />
                One number
              </p>

              <p className={passwordRules.special ? "valid" : ""}>
                <FiCheckCircle />
                One special symbol
              </p>
            </div>

            {/* Confirm Password */}

            <div className="reset-form-group">
              <label>Confirm Password</label>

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
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="reset-submit-btn"
              disabled={loading || !passwordValid}
            >
              {loading ? "Resetting Password..." : "Reset Password"}
              {!loading && <FiArrowRight />}
            </button>
          </form>
        )}

        <button
          className="back-login-btn"
          onClick={() => router.push("/login")}
        >
          â† Back to Login
        </button>
      </div>
    </main>
  );
}
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className="reset-password-page">Loading...</main>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
