"use client";

import "./RegisterCard.css";
import RegisterForm from "../RegisterForm/RegisterForm";

export default function RegisterCard() {
  return (
    <div className="register-card">
      <div className="register-card-header">
        <h2>User Registration</h2>

        <p>Create your account to get started</p>

        <span className="login-text">
          Already have an account?
          <a href="/login"> Login</a>
        </span>

        {/* Business Registration */}
        <a href="/register/business" className="business-register-btn">
          Register as a Business
        </a>
      </div>

      <RegisterForm />
    </div>
  );
}
