"use client";

import "./RegisterCard.css";

import RegisterForm from "../RegisterForm/RegisterForm";

export default function RegisterCard() {
  return (
    <div className="register-card">
      <div className="register-card-header">
        <h2>Business Registration</h2>

        <p>Register your business and start growing today.</p>

        <span>
          Already have a business account?
          <a href="/login"> Login</a>
        </span>
      </div>

      <RegisterForm />
    </div>
  );
}
