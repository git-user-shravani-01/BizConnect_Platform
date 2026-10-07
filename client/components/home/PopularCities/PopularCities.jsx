"use client";

import Link from "next/link";
import { FiMapPin, FiHome, FiShoppingBag, FiBriefcase } from "react-icons/fi";

import "./PopularCities.css";

export default function PopularCities({ data = [], loading = false }) {
  const cities = Array.isArray(data) ? data : [];

  if (loading) {
    return null;
  }

  return (
    <section className="popular-cities">
      <div className="popular-cities-header">
        <div>
          <span className="popular-cities-eyebrow">Browse Locations</span>

          <h2>Popular Cities</h2>
        </div>

        <Link href="/cities" className="popular-cities-view-all">
          View All <span>→</span>
        </Link>
      </div>

      <div className="popular-cities-grid">
        {cities.slice(0, 8).map((city, index) => {
          const cityName = city?.name || city?.city || city?.cityName || "City";

          const citySlug =
            city?.slug ||
            city?.id ||
            city?._id ||
            cityName.toLowerCase().replace(/\s+/g, "-");

          const businessCount = Number(
            city?.businessCount ??
              city?.businesses ??
              city?.count ??
              city?.totalBusinesses ??
              0,
          );

          const productCount = Number(
            city?.productCount ?? city?.products ?? 0,
          );

          const serviceCount = Number(
            city?.serviceCount ?? city?.services ?? 0,
          );

          /*
           * Prefer business count because Popular Cities
           * represents locations/business discovery.
           */
          const displayCount =
            businessCount > 0
              ? `${businessCount.toLocaleString("en-IN")} Businesses`
              : productCount > 0
                ? `${productCount.toLocaleString("en-IN")} Products`
                : serviceCount > 0
                  ? `${serviceCount.toLocaleString("en-IN")} Services`
                  : "Explore Businesses";

          const icons = [FiHome, FiMapPin, FiShoppingBag, FiBriefcase];
          const Icon = icons[index % icons.length];

          return (
            <Link
              key={city?._id || city?.id || citySlug || `city-${index}`}
              href={`/cities/${citySlug}`}
              className="popular-city-card"
            >
              <div className={`popular-city-icon icon-${index % 4}`}>
                <Icon />
              </div>

              <h3>{cityName}</h3>

              <p>{displayCount}</p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
