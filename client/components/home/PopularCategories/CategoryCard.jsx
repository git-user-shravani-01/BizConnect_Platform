"use client";

import "./CategoryCard.css";

export default function CategoryCard({ category }) {
  const Icon = category.icon;

  return (
    <div className="category-card">
      <div
        className="category-icon"
        style={{
          background: category.color,
          color: category.iconColor,
        }}
      >
        <Icon />
      </div>

      <h3>{category.name}</h3>

      <p>{category.count}</p>
    </div>
  );
}
