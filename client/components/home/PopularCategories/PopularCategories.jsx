"use client";

import { useRouter } from "next/navigation";
import {
  FiArrowRight,
  FiBriefcase,
  FiHome,
  FiShoppingCart,
  FiTruck,
  FiHeart,
  FiBookOpen,
  FiMonitor,
  FiTool,
  FiMapPin,
} from "react-icons/fi";

import "./PopularCategories.css";

const icons = [
  FiTruck,
  FiBriefcase,
  FiHeart,
  FiBookOpen,
  FiTool,
  FiHome,
  FiMonitor,
  FiMapPin,
  FiShoppingCart,
  FiBriefcase,
];

export default function PopularCategories({ data = [], loading = false }) {
  const router = useRouter();

  const categories = Array.isArray(data) ? data : [];

  const handleCategoryClick = (category) => {
    const id = category?._id || category?.id;

    if (!id) return;

    router.push(`/categories/${encodeURIComponent(String(id))}`);
  };

  const getCategoryName = (category) => {
    return (
      category?.name || category?.title || category?.categoryName || "Category"
    );
  };

  const getBusinessCount = (category) => {
    return Number(
      category?.businessCount ?? category?.count ?? category?.businesses ?? 0,
    );
  };

  const formatCount = (count) => {
    return new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(count);
  };

  return (
    <section className="popular-categories">
      {/* HEADER */}
      <div className="popular-categories-header">
        <div className="categories-heading">
          <p className="categories-eyebrow">Browse by Category</p>

          <h2>Popular Categories</h2>
        </div>

        <button
          type="button"
          className="categories-view-all"
          onClick={() => router.push("/categories")}
        >
          <span>View All</span>
          <FiArrowRight />
        </button>
      </div>

      {/* LOADING */}
      {loading && categories.length === 0 ? (
        <div className="categories-row">
          {Array.from({ length: 10 }).map((_, index) => (
            <div className="category-card category-skeleton" key={index}>
              <div className="skeleton-icon" />
              <div className="skeleton-line" />
              <div className="skeleton-small" />
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="categories-empty">No categories available.</div>
      ) : (
        /* DYNAMIC CATEGORIES */
        <div className="categories-row">
          {categories.map((category, index) => {
            const Icon = icons[index % icons.length];

            const name = getCategoryName(category);
            const count = getBusinessCount(category);

            return (
              <button
                type="button"
                className="category-card"
                key={String(
                  category?._id || category?.id || `${name}-${index}`,
                )}
                onClick={() => handleCategoryClick(category)}
              >
                <div className="category-icon">
                  <Icon />
                </div>

                <div className="category-name" title={name}>
                  {name}
                </div>

                <div className="category-count">
                  {formatCount(count)} {count === 1 ? "Business" : "Businesses"}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
