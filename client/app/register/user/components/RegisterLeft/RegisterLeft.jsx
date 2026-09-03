"use client";

import "./RegisterLeft.css";

import Image from "next/image";

import {
  FiShield,
  FiSearch,
  FiTag,
  FiMessageCircle,
  FiStar,
  FiLock,
} from "react-icons/fi";

export default function RegisterLeft() {
  return (
    <div className="register-left">
      {/* Logo */}

      <div className="left-logo">
        <Image
          src="/images/logo/logo.jpg"
          alt="BizConnect"
          width={160}
          height={45}
        />
      </div>

      {/* Heading */}

      <div className="left-heading">
        <h1>
          Create Your Account
          <br />
          Discover. Connect. <span>Grow.</span>
        </h1>

        <p>
          Join thousands of users who are discovering the best businesses,
          services and products across India.
        </p>
      </div>

      {/* Illustration */}

      <div className="left-illustration">
        <Image
          src="/images/auth/register-user.jpg"
          alt="Registration"
          width={470}
          height={340}
          priority
        />
      </div>

      {/* Features */}

      <div className="feature-grid">
        <div className="feature-card">
          <FiShield />
          <h4>Verified Businesses</h4>
          <p>Connect with trusted and verified businesses.</p>
        </div>

        <div className="feature-card">
          <FiSearch />
          <h4>Smart Search</h4>
          <p>Find exactly what you need instantly.</p>
        </div>

        <div className="feature-card">
          <FiTag />
          <h4>Best Offers</h4>
          <p>Exclusive deals and discounts.</p>
        </div>

        <div className="feature-card">
          <FiMessageCircle />
          <h4>Easy Communication</h4>
          <p>Chat or call businesses directly.</p>
        </div>

        <div className="feature-card">
          <FiStar />
          <h4>Reviews & Ratings</h4>
          <p>Real reviews from trusted users.</p>
        </div>

        <div className="feature-card">
          <FiLock />
          <h4>Safe & Secure</h4>
          <p>Your personal data stays protected.</p>
        </div>
      </div>

      {/* Bottom Security */}

      <div className="security-banner">
        <FiShield />

        <p>Your information is safe with us. We never share your data.</p>
      </div>
    </div>
  );
}
