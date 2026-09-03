import "./BusinessCard.css";

import Image from "next/image";

import {
  FaStar,
  FaHeart,
  FaPhone,
  FaWhatsapp,
  FaMapMarkerAlt,
  FaCheckCircle,
} from "react-icons/fa";

export default function BusinessCard({ business }) {
  return (
    <div className="business-card">
      <div className="image-box">
        <Image
          src={business.image}
          alt={business.name}
          width={400}
          height={250}
          className="business-image"
        />

        <span className="featured-tag">Featured</span>

        <button className="wishlist-btn">
          <FaHeart />
        </button>
      </div>

      <div className="business-content">
        <h3>{business.name}</h3>

        <div className="rating-row">
          <FaStar className="star" />

          <span>{business.rating}</span>

          <span className="reviews">({business.reviews})</span>

          {business.verified && (
            <span className="verified">
              <FaCheckCircle />
              Verified
            </span>
          )}
        </div>

        <p className="category">{business.category}</p>

        <p className="distance">
          <FaMapMarkerAlt />

          {business.distance}
        </p>

        <p className={business.open ? "status open" : "status closed"}>
          {business.open ? "Open Now" : "Closed"}
        </p>

        <div className="card-buttons">
          <button>
            <FaPhone />
          </button>

          <button>
            <FaWhatsapp />
          </button>

          <button>Direction</button>
        </div>
      </div>
    </div>
  );
}
