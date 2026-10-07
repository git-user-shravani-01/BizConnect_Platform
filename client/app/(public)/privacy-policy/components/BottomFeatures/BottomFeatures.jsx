"use client";

import "./BottomFeatures.css";

import { FiBriefcase, FiShield, FiLock, FiHeadphones } from "react-icons/fi";

const features = [
  {
    icon: <FiBriefcase />,
    title: "800,000+",
    subtitle: "Businesses Listed",
  },
  {
    icon: <FiShield />,
    title: "Trusted Platform",
    subtitle: "Verified & Secure",
  },
  {
    icon: <FiLock />,
    title: "Easy & Safe",
    subtitle: "Your Safety is Our Priority",
  },
  {
    icon: <FiHeadphones />,
    title: "24/7 Support",
    subtitle: "We're Here to Help",
  },
];

export default function BottomFeatures() {
  return (
    <section className="bottom-features">
      <div className="bottom-features-wrapper">
        {features.map((feature, index) => (
          <div className="feature-box" key={index}>
            <div className="feature-icon">{feature.icon}</div>

            <div className="feature-text">
              <h4>{feature.title}</h4>
              <p>{feature.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
