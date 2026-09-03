"use client";

import {
  FiEye,
  FiMessageSquare,
  FiPackage,
  FiUsers,
  FiArrowUpRight,
} from "react-icons/fi";

import "./StatCards.css";

const stats = [
  {
    title: "Profile Views",
    value: "2,842",
    change: "18.6%",
    icon: FiEye,
    type: "blue",
  },
  {
    title: "Enquiries",
    value: "156",
    change: "12.3%",
    icon: FiMessageSquare,
    type: "orange",
  },
  {
    title: "Products Views",
    value: "1,327",
    change: "15.4%",
    icon: FiPackage,
    type: "purple",
  },
  {
    title: "Total Leads",
    value: "98",
    change: "10.2%",
    icon: FiUsers,
    type: "green",
  },
];

export default function StatCards() {
  return (
    <section className="stat-cards-grid">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            className={`stat-card stat-card-${stat.type}`}
            key={stat.title}
          >
            <div className="stat-card-top">
              <div className="stat-card-icon">
                <Icon />
              </div>

              <span className="stat-card-growth">
                <FiArrowUpRight />
                {stat.change}
              </span>
            </div>

            <div className="stat-card-body">
              <span className="stat-card-title">{stat.title}</span>

              <strong className="stat-card-value">{stat.value}</strong>

              <span className="stat-card-description">
                Compared to last month
              </span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
