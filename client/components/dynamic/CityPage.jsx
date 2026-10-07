"use client";

import Link from "next/link";
import { MapPin, Star, CheckCircle2 } from "lucide-react";
import cityBusinesses from "@/constants/home/city-businesses.data";
import "./CityPage.css";

export default function CityPage({ city }) {
  const cityKey = String(city || "")
    .trim()
    .toLowerCase();

  const businesses = cityBusinesses[cityKey] || [];

  const displayCity = String(city || "")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <main className="city-shell">
      <div className="city-container">
        <div className="city-heading">
          <span>BIZCONNECT INDIA</span>

          <h1>Businesses in {displayCity}</h1>

          <p>
            <MapPin size={17} />
            Discover local businesses in {displayCity}.
          </p>
        </div>

        {businesses.length > 0 ? (
          <div className="city-grid">
            {businesses.map((business) => (
              <Link
                href={`/businesses/${business.id}`}
                key={business.id}
                className="city-card"
              >
                <div className="city-card-image">
                  <img src={business.image} alt={business.name} />
                </div>

                <div className="city-card-content">
                  <div className="city-card-title">
                    <h2>{business.name}</h2>

                    {business.verified && (
                      <CheckCircle2 size={18} className="verified-icon" />
                    )}
                  </div>

                  <p className="city-category">{business.category}</p>

                  <p className="city-location">
                    <MapPin size={15} />
                    {business.location}
                  </p>

                  <div className="city-rating">
                    <Star size={15} fill="currentColor" />

                    <strong>{business.rating}</strong>

                    <span>({business.reviews} reviews)</span>
                  </div>

                  <p className="city-description">{business.description}</p>

                  <span className="city-details">View business →</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="city-state">
            <h2>No businesses found</h2>

            <p>
              No dummy businesses are currently available for {displayCity}.
            </p>

            <Link href="/businesses">Browse all businesses →</Link>
          </div>
        )}
      </div>
    </main>
  );
}
