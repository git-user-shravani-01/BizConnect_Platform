"use client";

import "./ServiceHero.css";

import Image from "next/image";

import {
  FiStar,
  FiUsers,
  FiClock,
  FiShield,
  FiCheckCircle,
} from "react-icons/fi";

import { MdVerified } from "react-icons/md";

export default function ServiceHero({ business }) {
  if (!business) return null;

  return (
    <section className="service-hero">
      {/* LEFT */}

      <div className="hero-left">
        <span className="hero-category">{business.category}</span>

        <h1>
          {business.businessName}

          {business.verified && <MdVerified className="verified-icon" />}
        </h1>

        <p>
          {business.description ||
            "Professional services for homes, offices & commercial spaces."}
        </p>

        <div className="hero-rating">
          <div className="rating-item">
            <FiStar />
            <span>{business.rating}</span>
          </div>

          <span>({business.reviews} Reviews)</span>

          <div className="rating-item">
            <FiUsers />
            <span>12K+ Enquiries this month</span>
          </div>
        </div>

        <div className="hero-features">
          <div className="feature-card">
            <FiCheckCircle />
            <span>Quality Materials</span>
          </div>

          <div className="feature-card">
            <FiUsers />
            <span>Trained Professionals</span>
          </div>

          <div className="feature-card">
            <FiClock />
            <span>On-time Service</span>
          </div>

          <div className="feature-card">
            <FiShield />
            <span>Satisfaction Guaranteed</span>
          </div>
        </div>
      </div>

      {/* RIGHT */}

      <div className="hero-right">
        <Image
          src={business.image}
          alt={business.businessName}
          fill
          priority
          className="hero-image"
        />

        <div className="trusted-card">
          <FiShield className="trusted-icon" />

          <div>
            <strong>Trusted Service</strong>

            <p>Verified professionals</p>

            <small>Quality assured</small>
          </div>
        </div>
      </div>
    </section>
  );
}
