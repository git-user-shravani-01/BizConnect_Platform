"use client";

import "./BusinessCard.css";

import Link from "next/link";
import { API_ORIGIN } from "@/services/apiConfig";

import { FaStar, FaHeart, FaMapMarkerAlt, FaCheckCircle } from "react-icons/fa";

/* =========================================================
   IMAGE URL HANDLER
========================================================= */

const getImage = (business) => {
  if (!business) {
    return "/images/business-placeholder.jpg";
  }

  const possibleImage =
    business.logo ||
    business.image ||
    business.coverImage ||
    business.banner ||
    business.profileImage ||
    business.logoUrl ||
    (Array.isArray(business.images) ? business.images[0] : "");

  if (!possibleImage) {
    return "/images/business-placeholder.jpg";
  }

  const image = String(possibleImage).trim();

  if (!image) {
    return "/images/business-placeholder.jpg";
  }

  /* Already complete URL */

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  /* Backend uploads */

  if (image.startsWith("/uploads/")) {
    return `${API_ORIGIN}${image}`;
  }

  if (image.startsWith("uploads/")) {
    return `${API_ORIGIN}/${image}`;
  }

  /* Backend updates */

  if (image.startsWith("/updates/")) {
    return `${API_ORIGIN}${image}`;
  }

  if (image.startsWith("updates/")) {
    return `${API_ORIGIN}/${image}`;
  }

  /* Server relative image */

  if (image.startsWith("/")) {
    return image;
  }

  /*
   * If database contains only a filename/path,
   * try backend uploads path.
   */

  return `${API_ORIGIN}/uploads/${image}`;
};

/* =========================================================
   BUSINESS ID
========================================================= */

const getBusinessId = (business) => {
  return (
    business?._id || business?.id || business?.slug || business?.businessId
  );
};

/* =========================================================
   BUSINESS NAME
========================================================= */

const getBusinessName = (business) => {
  return business?.businessName || business?.name || "Business";
};

/* =========================================================
   CATEGORY
========================================================= */

const getCategory = (business) => {
  if (!business?.category) {
    return "";
  }

  if (typeof business.category === "object") {
    return business.category?.name || business.category?.title || "";
  }

  return business.category;
};

/* =========================================================
   RATING
========================================================= */

const getRating = (business) => {
  const rating =
    business?.rating ??
    business?.averageRating ??
    business?.reviewsAverage ??
    0;

  const numericRating = Number(rating);

  return Number.isFinite(numericRating) ? numericRating : 0;
};

/* =========================================================
   REVIEW COUNT
========================================================= */

const getReviewCount = (business) => {
  const count =
    business?.reviews ?? business?.reviewCount ?? business?.totalReviews ?? 0;

  const numericCount = Number(count);

  return Number.isFinite(numericCount) ? numericCount : 0;
};

/* =========================================================
   LOCATION
========================================================= */

const getLocation = (business) => {
  const city = business?.city || business?.location?.city || "";

  const state = business?.state || business?.location?.state || "";

  if (city && state) {
    return `${city}, ${state}`;
  }

  return city || state || "";
};

/* =========================================================
   COMPONENT
========================================================= */

export default function BusinessCard({ business }) {
  if (!business) {
    return null;
  }

  const id = getBusinessId(business);

  if (!id) {
    console.warn("BusinessCard: business has no _id, id or slug", business);

    return null;
  }

  const name = getBusinessName(business);
  const category = getCategory(business);
  const rating = getRating(business);
  const reviewCount = getReviewCount(business);
  const location = getLocation(business);
  const image = getImage(business);

  const isVerified =
    business?.verified === true ||
    business?.isVerified === true ||
    business?.verificationStatus === "verified";

  return (
    <Link
      href={`/businesses/${encodeURIComponent(String(id))}`}
      className="business-card-link"
    >
      <article className="business-card">
        {/* =========================
            IMAGE
        ========================== */}

        <div className="image-box">
          <img
            src={image}
            alt={`${name} business`}
            className="business-image"
            loading="lazy"
            onError={(event) => {
              if (
                event.currentTarget.src.endsWith(
                  "/images/business-placeholder.jpg",
                )
              ) {
                return;
              }

              event.currentTarget.src = "/images/business-placeholder.jpg";
            }}
          />

          <span className="featured-tag">Featured</span>

          <span
            className="wishlist-btn"
            aria-label={`Save ${name}`}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
          >
            <FaHeart />
          </span>
        </div>

        {/* =========================
            CONTENT
        ========================== */}

        <div className="business-content">
          <div className="business-title-row">
            <h3>{name}</h3>

            {isVerified && (
              <span className="verified" title="Verified Business">
                <FaCheckCircle />
              </span>
            )}
          </div>

          {/* RATING */}

          <div className="rating-row">
            <FaStar className="star" />

            <span>{rating.toFixed(1)}</span>

            <span className="reviews">
              ({reviewCount} {reviewCount === 1 ? "Review" : "Reviews"})
            </span>
          </div>

          {/* CATEGORY */}

          {category && <p className="category">{category}</p>}

          {/* LOCATION */}

          {location && (
            <p className="distance">
              <FaMapMarkerAlt />

              {location}
            </p>
          )}

          {/* DESCRIPTION */}

          {business?.description && (
            <p className="business-description">{business.description}</p>
          )}
        </div>
      </article>
    </Link>
  );
}
