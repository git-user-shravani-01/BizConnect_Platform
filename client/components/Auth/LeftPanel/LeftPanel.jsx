"use client";

import "./LeftPanel.css";

import Image from "next/image";

import {
  FiShield,
  FiSearch,
  FiTag,
  FiMessageCircle,
  FiStar,
  FiCheckCircle,
  FiBriefcase,
  FiTool,
  FiShoppingBag,
  FiUsers,
  FiHeart,
} from "react-icons/fi";

const features = [
  {
    icon: <FiShield />,
    title: "Verified Businesses",
    desc: "Trusted & verified businesses",
  },
  {
    icon: <FiSearch />,
    title: "Smart Search & Filters",
    desc: "Find exactly what you need",
  },
  {
    icon: <FiTag />,
    title: "Best Offers & Deals",
    desc: "Exclusive offers & discounts",
  },
  {
    icon: <FiMessageCircle />,
    title: "Easy Communication",
    desc: "Connect & enquire instantly",
  },
  {
    icon: <FiStar />,
    title: "Reviews & Ratings",
    desc: "Real reviews from real customers",
  },
  {
    icon: <FiCheckCircle />,
    title: "Safe & Secure",
    desc: "Your safety is our priority",
  },
];

const stats = [
  {
    icon: <FiBriefcase />,
    value: "500K+",
    label: "Businesses",
  },
  {
    icon: <FiTool />,
    value: "100K+",
    label: "Services",
  },
  {
    icon: <FiShoppingBag />,
    value: "5M+",
    label: "Products",
  },
  {
    icon: <FiUsers />,
    value: "10M+",
    label: "Happy Users",
  },
];

export default function LeftPanel() {
  return (
    <div className="left-panel">
      {/* Logo */}

      <div className="left-logo">
        <Image
          src="/images/logo/logo.jpg"
          alt="BizConnect"
          width={180}
          height={55}
        />
      </div>

      {/* Heading */}

      <h1>
        Connect. Discover.
        <br />
        <span>Grow</span> Together.
      </h1>

      <p className="left-desc">
        BizConnect India is your trusted platform to discover businesses,
        services and products across India.
      </p>

      {/* Illustration */}

      <div className="left-illustration">
        <Image
          src="/images/auth/login-illustration.jpg"
          alt="Illustration"
          fill
          className="illustration-img"
        />
      </div>

      {/* Features */}

      <div className="feature-grid">
        {features.map((item, index) => (
          <div className="feature-card" key={index}>
            <div className="feature-icon">{item.icon}</div>

            <h4>{item.title}</h4>

            <p>{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Stats */}

      <div className="stats-bar">
        {stats.map((item, index) => (
          <div className="stat-item" key={index}>
            {item.icon}

            <strong>{item.value}</strong>

            <span>{item.label}</span>
          </div>
        ))}
      </div>

      {/* India Card */}

      <div className="india-card">
        <div className="india-left">
          <Image
            src="/images/auth/india.jpg"
            alt="India"
            width={50}
            height={50}
          />

          <div>
            <h4>Made in India, for India</h4>

            <p>
              Empowering local businesses and connecting millions of people.
            </p>
          </div>
        </div>

        <FiHeart />
      </div>
    </div>
  );
}
