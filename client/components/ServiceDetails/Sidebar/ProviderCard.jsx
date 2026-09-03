"use client";

import "./ProviderCard.css";

import Image from "next/image";
import Link from "next/link";

import { FiStar, FiMapPin, FiPhone, FiArrowRight } from "react-icons/fi";

import { MdVerified } from "react-icons/md";

export default function ProviderCard({ business }) {
  if (!business) return null;

  return (
    <div className="provider-card">
      <div className="provider-image">
        <Image
          src={business.image}
          alt={business.businessName}
          fill
          className="provider-img"
        />
      </div>

      <div className="provider-content">
        <h3>
          {business.businessName}

          {business.verified && <MdVerified className="verified-icon" />}
        </h3>

        <div className="provider-rating">
          <FiStar />

          <span>{business.rating}</span>

          <small>({business.reviews} Reviews)</small>
        </div>

        <div className="provider-info">
          <p>
            <FiMapPin />
            {business.city}
          </p>

          <p>
            <FiPhone />
            {business.phone}
          </p>
        </div>

        <div className="provider-stats">
          <div>
            <strong>8+</strong>
            <span>Years</span>
          </div>

          <div>
            <strong>500+</strong>
            <span>Projects</span>
          </div>

          <div>
            <strong>4.8★</strong>
            <span>Rating</span>
          </div>
        </div>

        <Link href={`/business/${business.slug}`} className="provider-btn">
          View Business Profile
          <FiArrowRight />
        </Link>
      </div>
    </div>
  );
}
