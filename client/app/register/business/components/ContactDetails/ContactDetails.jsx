"use client";

import "./ContactDetails.css";

import {
  FiUser,
  FiPhone,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";
import { useState } from "react";

export default function ContactDetails({ formData, handleChange }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <section className="contact-section">
      <h3 className="section-title">Contact Person Details</h3>

      {/* Owner Name */}

      <div className="form-group">
        <label>Owner Name *</label>

        <div className="input-box">
          <FiUser />

          <input
            type="text"
            name="ownerName"
            value={formData.ownerName}
            onChange={handleChange}
            placeholder="Enter owner name"
            required
          />
        </div>
      </div>

      {/* Mobile + Email */}

      <div className="two-column">
        <div className="form-group">
          <label>Business Mobile *</label>

          <div className="phone-input">
            <div className="country-code">🇮🇳 +91</div>

            <input
              type="text"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              placeholder="Enter mobile number"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Business Email *</label>

          <div className="input-box">
            <FiMail />

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email address"
              required
            />
          </div>
        </div>
      </div>

      {/* Password */}

      <div className="two-column">
        <div className="form-group">
          <label>Password *</label>

          <div className="input-box">
            <FiLock />

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create password"
              minLength={6}
              pattern="(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*@)[A-Za-z0-9@]{6,}"
              title="Password must contain at least one capital letter, one small letter, one number and @"
              required
            />

            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
        </div>

        <div className="form-group">
          <label>Confirm Password *</label>

          <div className="input-box">
            <FiLock />

            <input
              type={showConfirm ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword || ""}
              onChange={handleChange}
              placeholder="Confirm password"
              required
            />

            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowConfirm(!showConfirm)}
            >
              {showConfirm ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
