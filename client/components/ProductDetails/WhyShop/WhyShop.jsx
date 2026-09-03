"use client";

import "./WhyShop.css";

import { FiTruck, FiShield, FiRefreshCw, FiHeadphones } from "react-icons/fi";

const features = [
  {
    icon: <FiTruck />,
    title: "Fast Delivery",
    description: "Quick delivery across India.",
  },
  {
    icon: <FiShield />,
    title: "Secure Payment",
    description: "100% safe and secure transactions.",
  },
  {
    icon: <FiRefreshCw />,
    title: "Easy Returns",
    description: "Hassle-free replacement & return policy.",
  },
  {
    icon: <FiHeadphones />,
    title: "24/7 Support",
    description: "Dedicated customer support anytime.",
  },
];

export default function WhyShop() {
  return (
    <section className="why-shop">
      <h2>Why Shop With BizConnect?</h2>

      <div className="why-grid">
        {features.map((item, index) => (
          <div className="why-card" key={index}>
            <div className="why-icon">{item.icon}</div>

            <h3>{item.title}</h3>

            <p>{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
