"use client";

import "./PopularCategories.css";

import categories from "@/constants/home/categories.data";
import CategoryCard from "./CategoryCard";

import { FaArrowRight } from "react-icons/fa";

export default function PopularCategories() {
  return (
    <section className="popular-categories">
      <div className="categories-header">
        <div>
          <p className="section-subtitle">Browse by Category</p>

          <h2>Popular Categories</h2>
        </div>

        <button className="view-btn">
          View All
          <FaArrowRight />
        </button>
      </div>

      <div className="categories-grid">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </section>
  );
}
