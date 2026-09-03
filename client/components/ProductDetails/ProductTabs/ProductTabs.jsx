"use client";

import "./ProductTabs.css";

import { useState } from "react";

export default function ProductTabs() {
  const tabs = [
    "Product Details",
    "Specifications",
    "Reviews (342)",
    "Questions & Answers",
  ];

  const [activeTab, setActiveTab] = useState(tabs[0]);

  return (
    <section className="product-tabs">
      <div className="tabs-header">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "active-tab" : ""}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
    </section>
  );
}
