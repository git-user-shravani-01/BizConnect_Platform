"use client";

import "./ServiceOverview.css";

import Image from "next/image";

import { FiCheckCircle } from "react-icons/fi";

export default function ServiceOverview({ business }) {
  if (!business) return null;

  const features = [
    "Expert installation & professional workmanship",
    "High-quality materials & genuine parts",
    "Leak-proof & long-lasting solutions",
    "Suitable for homes, offices & commercial spaces",
    "Post-service testing & customer support",
  ];

  return (
    <section className="service-overview">
      <div className="overview-content">
        <h2>About {business.businessName}</h2>

        <p>
          {business.description ||
            `Our verified professionals provide reliable ${business.category.toLowerCase()} services using quality materials and industry best practices. Every service is performed by experienced technicians to ensure customer satisfaction.`}
        </p>

        <ul>
          {features.map((item) => (
            <li key={item}>
              <FiCheckCircle />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="overview-image">
        <Image
          src={business.overviewImage || business.image}
          alt={business.businessName}
          fill
          className="overview-img"
        />

        <div className="overview-caption">
          <strong>Safe. Secure. Reliable.</strong>

          <p>Verified professionals you can trust.</p>
        </div>
      </div>
    </section>
  );
}
