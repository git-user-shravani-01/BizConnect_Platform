"use client";

import "./SearchResults.css";

import { useSearch } from "@/context/SearchContext";
import SearchCard from "../SearchCard/SearchCard";

import { FiList, FiGrid } from "react-icons/fi";

export default function SearchResults() {
  const {
    filteredBusinesses,
    paginatedBusinesses,

    sortBy,
    setSortBy,

    viewMode,
    setViewMode,

    currentPage,
    setCurrentPage,

    totalPages,
    businessesPerPage,
  } = useSearch();

  const startResult =
    filteredBusinesses.length === 0
      ? 0
      : (currentPage - 1) * businessesPerPage + 1;

  const endResult = Math.min(
    currentPage * businessesPerPage,
    filteredBusinesses.length,
  );

  return (
    <section className="search-results">
      {/* Header */}

      <div className="results-header">
        <div>
          <h2>Businesses</h2>

          <p>
            Showing <strong>{startResult}</strong> -
            <strong> {endResult}</strong> of{" "}
            <strong>{filteredBusinesses.length}</strong> Businesses
          </p>
        </div>

        <div className="results-actions">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="recommended">Recommended</option>
            <option value="rating">Highest Rated</option>
            <option value="distance">Nearest</option>
            <option value="name">A - Z</option>
          </select>

          <button
            className={`view-btn ${viewMode === "list" ? "active" : ""}`}
            onClick={() => setViewMode("list")}
          >
            <FiList />
            List
          </button>

          <button
            className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
            onClick={() => setViewMode("grid")}
          >
            <FiGrid />
            Grid
          </button>
        </div>
      </div>

      {/* Cards */}

      <div className="cards-wrapper">
        {paginatedBusinesses.length > 0 ? (
          paginatedBusinesses.map((business) => (
            <SearchCard key={business.id} business={business} />
          ))
        ) : (
          <div className="empty-state">
            <h3>No Businesses Found</h3>
            <p>Try another keyword or change filters.</p>
          </div>
        )}
      </div>

      {/* Pagination */}

      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
          >
            Previous
          </button>

          <div className="page-numbers">
            {Array.from({ length: totalPages }, (_, index) => {
              const page = index + 1;

              return (
                <button
                  key={page}
                  className={`page ${
                    currentPage === page ? "active-page" : ""
                  }`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              );
            })}
          </div>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
