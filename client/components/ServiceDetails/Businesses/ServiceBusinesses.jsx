"use client";

import "./ServiceBusinesses.css";

import Image from "next/image";
import Link from "next/link";

import { FiMapPin, FiPhone, FiStar } from "react-icons/fi";
import { MdVerified } from "react-icons/md";

import businesses from "@/data/businesses";

export default function ServiceBusinesses({ business }) {
  const relatedBusinesses = businesses
    .filter(
      (item) =>
        item.category === business.category && item.slug !== business.slug,
    )
    .slice(0, 4);

  return (
    <section className="service-businesses">
      <div className="section-heading">
        <h2>Businesses Offering This Service</h2>

        <Link href="/search">View All</Link>
      </div>

      <div className="business-list">
        {relatedBusinesses.map((item) => (
          <Link
            href={`/services/${item.slug}`}
            className="business-card"
            key={item.id}
          >
            <div className="business-image">
              <Image
                src={item.image}
                alt={item.businessName}
                fill
                className="img"
              />
            </div>

            <div className="business-info">
              <h3>
                {item.businessName}

                {item.verified && <MdVerified className="verified" />}
              </h3>

              <div className="rating">
                <FiStar />

                <span>{item.rating}</span>

                <small>({item.reviews})</small>
              </div>

              <p>
                <FiMapPin />

                {item.city}
              </p>

              <p>
                <FiPhone />

                {item.phone}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
