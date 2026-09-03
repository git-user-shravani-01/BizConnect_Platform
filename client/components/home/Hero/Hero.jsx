"use client";

// ==========================================
// Imports
// ==========================================

import Image from "next/image";
import { FaUtensils, FaCar } from "react-icons/fa";
import { GiComb } from "react-icons/gi";

import "./Hero.css";

// ==========================================
// Constants
// ==========================================

const HERO_CONTENT = {
  tag: "India's #1 Local Business Directory",

  heading: ["Discover Every", "Business, Service &", "Product Near You"],

  description:
    "From roadside stalls to India's leading brands, BizConnect helps you find trusted businesses, professional services, and products in your locality—all in one place.",
};

const floatingCards = [
  {
    id: 1,
    title: "Prince Automotive",
    subtitle: "Open • ⭐ 4.8",
    icon: FaUtensils,
    className: "restaurant",
  },
  {
    id: 2,
    title: "Hair Spa",
    subtitle: "Beauty Salon",
    icon: GiComb,
    className: "salon",
  },
  {
    id: 3,
    title: "Engine Oil",
    subtitle: "Automobile",
    icon: FaCar,
    className: "oil",
  },
];

// ==========================================
// Hero Component
// ==========================================

export default function Hero() {
  return (
    <section className="hero">
      {/* ==========================================
          Hero Left Section - Start
      ========================================== */}

      <div className="hero-left">
        <span className="hero-tag">{HERO_CONTENT.tag}</span>

        <h1>
          {HERO_CONTENT.heading.map((line, index) => (
            <span key={index}>
              {line}
              <br />
            </span>
          ))}
        </h1>

        <p>{HERO_CONTENT.description}</p>
      </div>

      {/* ==========================================
          Hero Left Section - End
      ========================================== */}

      {/* ==========================================
          Hero Right Section - Start
      ========================================== */}

      <div className="hero-right">
        {floatingCards.map((card) => {
          const Icon = card.icon;

          return (
            <div key={card.id} className={`floating-card ${card.className}`}>
              <div className="icon">
                <Icon />
              </div>

              <div>
                <h4>{card.title}</h4>
                <p>{card.subtitle}</p>
              </div>
            </div>
          );
        })}

        <Image
          src="/images/hero.png"
          alt="BizConnect Hero Banner"
          width={520}
          height={520}
          priority
          className="hero-image"
        />
      </div>

      {/* ==========================================
          Hero Right Section - End
      ========================================== */}
    </section>
  );
}
