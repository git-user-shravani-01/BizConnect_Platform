"use client";

import "./SearchCard.css";
import Image from "next/image";
import Link from "next/link";

import { FiPhone, FiHeart, FiMapPin, FiClock, FiEye } from "react-icons/fi";

import { FaWhatsapp } from "react-icons/fa";
import { MdVerified } from "react-icons/md";

export default function SearchCard({ business }) {
  return (
    <article className="search-card">
      {/* Image */}
      <div className="card-image">
        {business.featured && <span className="featured-badge">Featured</span>}

        <button className="wishlist-btn">
          <FiHeart />
        </button>

        <Image
          src={business.image}
          alt={business.businessName}
          fill
          sizes="220px"
          className="business-image"
        />
      </div>

      {/* Content */}
      <div className="card-content">
        <div className="top-row">
          <h2>
            {business.businessName}
            {business.verified && <MdVerified className="verified" />}
          </h2>

          <div className="rating-box">
            ⭐ {business.rating}
            <span> ({business.reviews})</span>
          </div>
        </div>

        <p className="business-category">{business.category}</p>

        <div className="status-row">
          <span className={business.open ? "open" : "closed"}>
            {business.open ? "Open Now" : "Closed"}
          </span>

          <span>
            <FiClock /> Closes at {business.closingTime}
          </span>
        </div>

        <div className="location-row">
          <FiMapPin />
          <span>
            {business.distance} • {business.city}
          </span>
        </div>

        <div className="service-tags">
          {business.services.slice(0, 3).map((service) => (
            <span key={service}>{service}</span>
          ))}

          {business.services.length > 3 && (
            <span>+{business.services.length - 3}</span>
          )}
        </div>

        <div className="offer-box">🎉 {business.offer}</div>
      </div>

      {/* Buttons */}
      <div className="card-actions">
        <a href={`tel:${business.phone}`} className="call-btn">
          <FiPhone />
          Call
        </a>

        <a
          href={`https://wa.me/${(business.phone || "").replace(/\D/g,"")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="whatsapp-btn"
        >
          <FaWhatsapp />
          WhatsApp
        </a>

        <Link href={`/services/${business.slug}`} className="details-btn">
          <FiEye />
          View Details
        </Link>
      </div>
    </article>
  );
}
