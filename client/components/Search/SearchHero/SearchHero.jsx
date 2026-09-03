"use client";

import "./SearchHero.css";

import { FiChevronRight, FiChevronDown, FiList, FiMap } from "react-icons/fi";

export default function SearchHero() {
  return (
    <section className="search-hero">
      <div className="hero-container">
        {/* Heading */}

        <div className="hero-top">
          <div className="hero-left">
            <h1>
              Car Service <br />
              <span>
                near Pune,
                <br />
                Maharashtra
              </span>
              <FiChevronDown className="location-icon" />
            </h1>

            <p>
              Showing results for
              <strong> Businesses, Services & Products</strong>
            </p>
          </div>

          <div className="hero-right">
            <div className="results">
              <strong>1,256</strong>
              <span>results found</span>
            </div>

            <select>
              <option>Sort by: Relevance</option>
              <option>Highest Rated</option>
              <option>Nearest</option>
            </select>
          </div>
        </div>

        {/* Buttons */}

        <div className="view-buttons">
          <button className="active">
            <FiList />
            List View
          </button>

          <button>
            <FiMap />
            Map View
          </button>
        </div>
      </div>
    </section>
  );
}
