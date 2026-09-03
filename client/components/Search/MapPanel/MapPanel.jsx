"use client";

import "./MapPanel.css";
import { useSearch } from "@/context/SearchContext";
import { FiMapPin, FiPhone, FiNavigation, FiStar } from "react-icons/fi";

export default function MapPanel() {
  const { filteredBusinesses } = useSearch();

  if (!filteredBusinesses.length) {
    return (
      <aside className="map-panel">
        <div className="map-card">
          <h2>No Businesses Found</h2>
          <p>Please change your search or filters.</p>
        </div>
      </aside>
    );
  }

  const business = filteredBusinesses[0];

  const location = business.address || business.city || "Pune";

  return (
    <aside className="map-panel">
      <div className="map-card">
        <iframe
          title={business.businessName}
          src={`https://www.google.com/maps?q=${encodeURIComponent(
            location,
          )}&output=embed`}
          width="100%"
          height="320"
          style={{
            border: 0,
          }}
          loading="lazy"
          allowFullScreen
        />

        <div className="map-details">
          <h3>{business.businessName}</h3>

          <p className="location">
            <FiMapPin />
            {location}
          </p>

          <p className="rating">
            <FiStar />
            {business.rating} ({business.reviews} Reviews)
          </p>

          <a href={`tel:${business.phone}`} className="contact-btn">
            <FiPhone />
            Call Business
          </a>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              location,
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="direction-btn"
          >
            <FiNavigation />
            Get Directions
          </a>
        </div>
      </div>
    </aside>
  );
}
