"use client";

import "./CategoryTabs.css";

import {
  FiGrid,
  FiSettings,
  FiUser,
  FiBriefcase,
  FiCreditCard,
  FiUserCheck,
} from "react-icons/fi";

const categories = [
  {
    icon: <FiGrid />,
    name: "All Questions",
    count: 21,
    active: true,
  },
  {
    icon: <FiSettings />,
    name: "General",
    count: 5,
  },
  {
    icon: <FiUser />,
    name: "For Customers",
    count: 6,
  },
  {
    icon: <FiBriefcase />,
    name: "For Businesses",
    count: 5,
  },
  {
    icon: <FiCreditCard />,
    name: "Payments",
    count: 3,
  },
  {
    icon: <FiUserCheck />,
    name: "Account",
    count: 2,
  },
];

export default function CategoryTabs() {
  return (
    <section className="faq-tabs-section">
      <div className="faq-tabs-container">
        {categories.map((item, index) => (
          <button
            key={index}
            className={`faq-tab ${item.active ? "active" : ""}`}
          >
            <span className="tab-icon">{item.icon}</span>

            <span className="tab-text">{item.name}</span>

            <span className="tab-count">{item.count}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
