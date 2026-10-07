"use client";

import { useRouter } from "next/navigation";
import { FiArrowRight, FiHeart, FiStar } from "react-icons/fi";

import "./FeaturedBusinesses.css";

export default function FeaturedBusinesses({ data = [], loading = false }) {
  const router = useRouter();

  const businesses = Array.isArray(data)
    ? data.filter((business) => business)
    : [];

  const handleBusinessClick = (business) => {
    const id = business?._id || business?.id;

    if (!id) return;

    router.push(`/businesses/${encodeURIComponent(String(id))}`);
  };

  return (
    <section id="popular-businesses" className="featured-businesses">
      {/* ================= HEADER ================= */}
      <div className="featured-header">
        <div>
          <p className="featured-eyebrow">Premium Listings</p>

          <h2>Featured Businesses</h2>
        </div>

        <button
          type="button"
          className="featured-view-all"
          onClick={() => router.push("/businesses")}
        >
          <span>View All</span>
          <FiArrowRight />
        </button>
      </div>

      {/* ================= LOADING ================= */}
      {loading && businesses.length === 0 ? (
        <div className="featured-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="business-card business-skeleton" key={index}>
              <div className="skeleton-business-image" />

              <div className="skeleton-business-content">
                <div className="skeleton-title" />
                <div className="skeleton-text" />
                <div className="skeleton-text short" />
              </div>
            </div>
          ))}
        </div>
      ) : businesses.length === 0 ? (
        <div className="featured-empty">No featured businesses available.</div>
      ) : (
        /* ================= BUSINESS CARDS ================= */
        <div className="featured-grid">
          {businesses.slice(0, 4).map((business, index) => {
            const id = business?._id || business?.id || index;

            const name =
              business?.businessName ||
              business?.name ||
              business?.companyName ||
              "Business";

            const image =
              business?.coverImage ||
              business?.image ||
              business?.businessImage ||
              business?.logo ||
              business?.images?.[0] ||
              null;

            const rating = Number(
              business?.rating ?? business?.averageRating ?? 0,
            );

            const reviews =
              business?.reviewsCount ??
              business?.reviewCount ??
              business?.reviews?.length ??
              0;

            const category =
              business?.categoryName ||
              business?.category?.name ||
              business?.category ||
              "Business";

            const city =
              business?.cityName ||
              business?.city?.name ||
              business?.city ||
              "";

            const verified =
              business?.isVerified ?? business?.verified ?? false;

            return (
              <article
                className="business-card"
                key={String(id)}
                onClick={() => handleBusinessClick(business)}
              >
                {/* IMAGE */}
                <div className="business-image-wrapper">
                  {image ? (
                    <img
                      src={image}
                      alt={name}
                      className="business-image"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                        event.currentTarget.nextElementSibling.style.display =
                          "flex";
                      }}
                    />
                  ) : null}

                  <div
                    className="business-image-placeholder"
                    style={{
                      display: image ? "none" : "flex",
                    }}
                  >
                    <span>{name.charAt(0).toUpperCase()}</span>
                  </div>

                  {/* FEATURED */}
                  <span className="featured-badge">Featured</span>

                  {/* HEART */}
                  <button
                    type="button"
                    className="business-favorite"
                    onClick={(event) => {
                      event.stopPropagation();
                    }}
                    aria-label="Add to favorites"
                  >
                    <FiHeart />
                  </button>
                </div>

                {/* CONTENT */}
                <div className="business-content">
                  <h3 title={name}>{name}</h3>

                  <div className="business-rating">
                    <FiStar />

                    <span>{rating.toFixed(1)}</span>

                    <span className="review-count">({reviews} Reviews)</span>
                  </div>

                  <p className="business-category">{category}</p>

                  {city && <p className="business-location">{city}</p>}

                  {verified && (
                    <span className="verified-business">✓ Verified</span>
                  )}

                  <div className="business-actions">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleBusinessClick(business);
                      }}
                    >
                      View Business
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
