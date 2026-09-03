"use client";

import "./RegisterLeft.css";

import Image from "next/image";

import {
  FiShield,
  FiUsers,
  FiTrendingUp,
  FiBriefcase,
  FiBarChart2,
  FiAward,
} from "react-icons/fi";

export default function RegisterLeft() {
  return (
    <div className="register-left">
      {/* Logo */}

      <div className="left-logo">
        <Image
          src="/images/logo/logo.jpg"
          alt="BizConnect"
          width={170}
          height={50}
          priority
        />
      </div>

      {/* Heading */}

      <div className="left-heading">
        <h1>
          Grow Your Business
          <br />
          <span>Reach Thousands of Customers</span>
        </h1>

        <p>
          Join thousands of businesses across India. Showcase your products,
          services and receive genuine customer enquiries every day.
        </p>
      </div>

      {/* Illustration */}

      <div className="left-illustration">
        <Image
          src="/images/auth/register-business.jpg"
          alt="Business Registration"
          width={520}
          height={360}
          priority
        />
      </div>

      {/* Features */}

      <div className="feature-grid">
        <div className="feature-card">
          <FiShield />
          <h4>Verified Business Listing</h4>
          <p>Build trust with a verified business profile.</p>
        </div>

        <div className="feature-card">
          <FiUsers />
          <h4>Customer Leads</h4>
          <p>Receive enquiries from nearby customers instantly.</p>
        </div>

        <div className="feature-card">
          <FiTrendingUp />
          <h4>Increase Visibility</h4>
          <p>Appear in local searches and grow your reach.</p>
        </div>

        <div className="feature-card">
          <FiBriefcase />
          <h4>Manage Services</h4>
          <p>Add products, services and business information easily.</p>
        </div>

        <div className="feature-card">
          <FiBarChart2 />
          <h4>Business Analytics</h4>
          <p>Track profile views, enquiries and customer activity.</p>
        </div>

        <div className="feature-card">
          <FiAward />
          <h4>Build Brand Trust</h4>
          <p>Collect ratings and reviews to grow your reputation.</p>
        </div>
      </div>

      {/* Bottom Banner */}

      <div className="security-banner">
        <FiShield />

        <p>
          Secure registration with complete business verification and protected
          account access.
        </p>
      </div>
    </div>
  );
}
