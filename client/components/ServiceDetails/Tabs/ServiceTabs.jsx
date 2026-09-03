"use client";

import "./ServiceTabs.css";

export default function ServiceTabs({ business }) {
  const reviews = business?.reviews || 0;

  return (
    <section className="service-tabs">
      <div className="tabs-container">
        <button className="tab active">Overview</button>

        <button className="tab">Packages & Pricing</button>

        <button className="tab">Businesses ({reviews})</button>

        <button className="tab">Reviews ({reviews})</button>

        <button className="tab">FAQs</button>
      </div>
    </section>
  );
}
