"use client";

import "./Stats.css";

export default function Stats({ data = [], loading = false }) {
  const stats = Array.isArray(data) ? data : [];

  if (loading && stats.length === 0) {
    return (
      <section className="stats">
        {Array.from({ length: 4 }).map((_, index) => (
          <article className="stat-card stat-skeleton" key={index}>
            <div className="stat-skeleton-number" />
            <div className="stat-skeleton-label" />
          </article>
        ))}
      </section>
    );
  }

  if (stats.length === 0) {
    return null;
  }

  return (
    <section className="stats">
      {stats.slice(0, 4).map((item, index) => {
        const icon =
          typeof item?.icon === "string" ? item.icon : item?.emoji || "";

        const number = item?.number ?? item?.value ?? 0;

        const label = item?.label || item?.title || item?.name || "Stats";

        return (
          <article className="stat-card" key={item?.id || index}>
            {icon && <div className="stat-icon">{icon}</div>}

            <div className="stat-content">
              <h2>{number}</h2>
              <p>{label}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}
