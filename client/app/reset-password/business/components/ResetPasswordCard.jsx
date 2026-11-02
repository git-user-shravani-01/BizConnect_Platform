"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiUrl } from "@/services/apiConfig";
import { FiLock, FiEye, FiEyeOff } from "react-icons/fi";

function ResetPasswordForm({ role }) {
  const searchParams = useSearchParams();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const response = await fetch(
        apiUrl("/auth/reset-password"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            password,
            role,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        alert("Password Reset Successfully");
        window.location.href =
          role === "customer" ? "/login/user" : "/login/business";
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }
  };

  return (
    <div
      style={{
        maxWidth: "500px",
        margin: "80px auto",
        padding: "40px",
        background: "#fff",
        borderRadius: "15px",
        boxShadow: "0 10px 30px rgba(0,0,0,.08)",
      }}
    >
      <h2 style={{ marginBottom: 10 }}>Reset Password</h2>

      <p style={{ color: "#666", marginBottom: 30 }}>
        Create your new password.
      </p>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 20 }}>
          <label>New Password</label>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              border: "1px solid #ddd",
              borderRadius: "10px",
              padding: "12px",
              marginTop: 8,
            }}
          >
            <FiLock />

            <input
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                marginLeft: 10,
              }}
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                border: "none",
                background: "transparent",
              }}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
        </div>

        <div style={{ marginBottom: 30 }}>
          <label>Confirm Password</label>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              border: "1px solid #ddd",
              borderRadius: "10px",
              padding: "12px",
              marginTop: 8,
            }}
          >
            <FiLock />

            <input
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                marginLeft: 10,
              }}
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              style={{
                border: "none",
                background: "transparent",
              }}
            >
              {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          style={{
            width: "100%",
            height: "50px",
            border: "none",
            borderRadius: "10px",
            background: "#0f8a43",
            color: "#fff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Reset Password
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordCard({ role }) {
  return (
    <Suspense
      fallback={
        <div
          style={{
            maxWidth: "500px",
            margin: "80px auto",
            padding: "40px",
            textAlign: "center",
          }}
        >
          Loading...
        </div>
      }
    >
      <ResetPasswordForm role={role} />
    </Suspense>
  );
}