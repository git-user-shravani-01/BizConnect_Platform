"use client";

// ==========================================
// Imports
// ==========================================

import "./Stats.css";
import stats from "@/constants/home/stats.data.js";
// ==========================================
// Stats Component
// ==========================================

export default function Stats() {
  return (
    <section className="stats">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <article className="stat-card" key={item.id}>
            <div
              className="stat-icon"
              style={{
                backgroundColor: item.color,
                color: item.iconColor,
              }}
            >
              <Icon />
            </div>

            <div className="stat-content">
              <h2>{item.number}</h2>

              <p>{item.title}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}
