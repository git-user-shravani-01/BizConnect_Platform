"use client";

import "./StatsBar.css";

import { FiUsers, FiMapPin, FiBriefcase, FiHeadphones } from "react-icons/fi";

export default function StatsBar() {
  return (
    <section className="stats-bar">
      <div className="stat-item">
        <FiUsers />
        <div>
          <h3>500K+</h3>
          <p>Happy Users</p>
        </div>
      </div>

      <div className="stat-item">
        <FiMapPin />
        <div>
          <h3>250+</h3>
          <p>Cities Covered</p>
        </div>
      </div>

      <div className="stat-item">
        <FiBriefcase />
        <div>
          <h3>100K+</h3>
          <p>Businesses</p>
        </div>
      </div>

      <div className="stat-item">
        <FiHeadphones />
        <div>
          <h3>24/7</h3>
          <p>Customer Support</p>
        </div>
      </div>
    </section>
  );
}
