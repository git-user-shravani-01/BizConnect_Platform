"use client";

import "./SearchToolbar.css";

import { FiSearch, FiMapPin, FiGrid } from "react-icons/fi";
import { useSearch } from "@/context/SearchContext";

export default function SearchToolbar() {
  const search = useSearch();

  // If SearchProvider is missing, don't crash
  if (!search) {
    return (
      <section className="search-toolbar">
        <div className="toolbar-wrapper">
          <div className="toolbar-search">
            <FiSearch className="toolbar-icon" />
            <input
              type="text"
              placeholder="Search businesses, services..."
              disabled
            />
          </div>

          <div className="toolbar-select">
            <FiGrid className="toolbar-icon" />
            <select disabled>
              <option>All Categories</option>
            </select>
          </div>

          <div className="toolbar-select">
            <FiMapPin className="toolbar-icon" />
            <select disabled>
              <option>All Cities</option>
            </select>
          </div>

          <button className="toolbar-btn" disabled>
            Search
          </button>
        </div>
      </section>
    );
  }

  const {
    businesses = [],
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    selectedCity,
    setSelectedCity,
  } = search;

  const categories = [...new Set(businesses.map((b) => b.category))];
  const cities = [...new Set(businesses.map((b) => b.city))];

  return (
    <section className="search-toolbar">
      <div className="toolbar-wrapper">
        {/* Search */}
        <div className="toolbar-search">
          <FiSearch className="toolbar-icon" />

          <input
            type="text"
            placeholder="Search businesses, services..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Category */}
        <div className="toolbar-select">
          <FiGrid className="toolbar-icon" />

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
        <div className="toolbar-select">
          <FiMapPin className="toolbar-icon" />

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

        {/* Button */}
        <button className="toolbar-btn">Search</button>
      </div>
    </section>
  );
}
