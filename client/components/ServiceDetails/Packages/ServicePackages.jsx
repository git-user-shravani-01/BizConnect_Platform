"use client";

import "./ServicePackages.css";

import { FiCheck } from "react-icons/fi";

export default function ServicePackages({ business }) {
  const packages = [
    {
      id: 1,
      title: "Basic",
      price: "₹499",
      features: ["Inspection", "Professional Service", "30 Days Support"],
    },
    {
      id: 2,
      title: "Standard",
      price: "₹999",
      popular: true,
      features: [
        "Everything in Basic",
        "Premium Materials",
        "Priority Support",
      ],
    },
    {
      id: 3,
      title: "Premium",
      price: "₹1999",
      features: ["Everything Included", "Doorstep Service", "1 Year Warranty"],
    },
  ];

  return (
    <section className="service-packages">
      <h2>Packages & Pricing</h2>

      <div className="packages-grid">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className={`package-card ${pkg.popular ? "popular" : ""}`}
          >
            {pkg.popular && <span className="popular-badge">Most Popular</span>}

            <h3>{pkg.title}</h3>

            <div className="package-price">{pkg.price}</div>

            <ul>
              {pkg.features.map((item) => (
                <li key={item}>
                  <FiCheck />
                  {item}
                </li>
              ))}
            </ul>

            <button>Book Now</button>
          </div>
        ))}
      </div>
    </section>
  );
}
