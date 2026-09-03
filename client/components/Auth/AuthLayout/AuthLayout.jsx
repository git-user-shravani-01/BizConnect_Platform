"use client";

import "./AuthLayout.css";

export default function AuthLayout({ left, right }) {
  return (
    <section className="auth-page">
      <div className="auth-container">
        <div className="auth-left">{left}</div>

        <div className="auth-right">{right}</div>
      </div>
    </section>
  );
}
