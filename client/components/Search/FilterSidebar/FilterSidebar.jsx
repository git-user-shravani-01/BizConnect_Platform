"use client";

import "./FilterSidebar.css";

import { useSearch } from "@/context/SearchContext";

import { FiFilter } from "react-icons/fi";

export default function FilterSidebar() {
  const {
    businesses,

    selectedCategory,
    setSelectedCategory,

    selectedCity,
    setSelectedCity,

    selectedRating,
    setSelectedRating,

    featuredOnly,
    setFeaturedOnly,

    verifiedOnly,
    setVerifiedOnly,

    openNow,
    setOpenNow,

    clearFilters,
  } = useSearch();

  const categories = [...new Set(businesses.map((b) => b.category))];

  const cities = [...new Set(businesses.map((b) => b.city))];

  return (
    <aside className="filter-sidebar">
      <div className="filter-header">
        <h2>
          <FiFilter />
          Filters
        </h2>

        <button onClick={clearFilters}>Clear All</button>
      </div>

      {/* Category */}

      <div className="filter-card">
        <label>Category</label>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* City */}

      <div className="filter-card">
        <label>City</label>

        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
        >
          <option value="">All Cities</option>

          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      {/* Rating */}

      <div className="filter-card">
        <label>Minimum Rating</label>

        <select
          value={selectedRating}
          onChange={(e) => setSelectedRating(Number(e.target.value))}
        >
          <option value="0">All Ratings</option>
          <option value="4">4+ Stars</option>
          <option value="4.5">4.5+ Stars</option>
          <option value="4.8">4.8+ Stars</option>
        </select>
      </div>

      {/* Checkboxes */}

      <div className="filter-card">
        <label className="checkbox">
          <input
            type="checkbox"
            checked={featuredOnly}
            onChange={(e) => setFeaturedOnly(e.target.checked)}
          />
          Featured Only
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
          />
          Verified Only
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={openNow}
            onChange={(e) => setOpenNow(e.target.checked)}
          />
          Open Now
        </label>
      </div>
    </aside>
  );
}
