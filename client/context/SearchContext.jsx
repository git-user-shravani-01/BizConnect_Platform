"use client";

import { createContext, useContext, useMemo, useState, useEffect } from "react";

import api from "@/services/api";

const SearchContext = createContext(null);

export function SearchProvider({ children }) {
  // =====================================
  // Master Data
  // =====================================

  const [businesses, setBusinesses] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // =====================================
  // Search
  // =====================================

  const [searchTerm, setSearchTerm] = useState("");

  // =====================================
  // Filters
  // =====================================

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedRating, setSelectedRating] = useState(0);

  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [openNow, setOpenNow] = useState(false);

  // =====================================
  // Sorting
  // =====================================

  const [sortBy, setSortBy] = useState("recommended");

  // =====================================
  // Layout
  // =====================================

  const [viewMode, setViewMode] = useState("list");

  // =====================================
  // View All
  // =====================================

  const [showAll, setShowAll] = useState(false);

  // =====================================
  // Pagination
  // =====================================

  const [currentPage, setCurrentPage] = useState(1);

  const businessesPerPage = 6;

  // =====================================
  // Fetch Businesses
  // =====================================

  const fetchBusinesses = async () => {
    try {
      setLoading(true);

      const response = await api.get("/businesses");

      const formattedBusinesses = response.data.data.map((business) => ({
        id: business._id,
        ...business,

        category: business.category?.name || "",

        city: business.city,

        reviews: business.totalReviews || 0,

        featured: business.verified,

        verified: business.verified,

        open: true,

        distance: "0",

        services: [],
      }));

      setBusinesses(formattedBusinesses);
    } catch (err) {
      console.error(err);

      setError("Failed to load businesses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  // =====================================
  // Filter + Sort
  // =====================================

  const filteredBusinesses = useMemo(() => {
    let results = businesses.filter((business) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        search === "" ||
        business.businessName.toLowerCase().includes(search) ||
        business.category.toLowerCase().includes(search) ||
        business.city.toLowerCase().includes(search);

      const matchesCategory =
        !selectedCategory || business.category === selectedCategory;

      const matchesCity =
        !selectedCity ||
        business.city.toLowerCase().includes(selectedCity.toLowerCase());

      const matchesRating =
        selectedRating === 0 || business.rating >= selectedRating;

      const matchesFeatured = !featuredOnly || business.featured;

      const matchesVerified = !verifiedOnly || business.verified;

      const matchesOpen = !openNow || business.open;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesCity &&
        matchesRating &&
        matchesFeatured &&
        matchesVerified &&
        matchesOpen
      );
    });

    switch (sortBy) {
      case "rating":
        results.sort((a, b) => b.rating - a.rating);
        break;

      case "reviews":
        results.sort((a, b) => b.reviews - a.reviews);
        break;

      case "distance":
        results.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
        break;

      case "name":
        results.sort((a, b) => a.businessName.localeCompare(b.businessName));
        break;

      default:
        break;
    }

    return results;
  }, [
    businesses,
    searchTerm,
    selectedCategory,
    selectedCity,
    selectedRating,
    featuredOnly,
    verifiedOnly,
    openNow,
    sortBy,
  ]);

  // =====================================
  // Pagination
  // =====================================

  const totalPages = Math.ceil(filteredBusinesses.length / businessesPerPage);

  const paginatedBusinesses = filteredBusinesses.slice(
    (currentPage - 1) * businessesPerPage,
    currentPage * businessesPerPage,
  );

  // =====================================
  // Reset Pagination
  // =====================================

  useEffect(() => {
    setCurrentPage(1);
    setShowAll(false);
  }, [
    searchTerm,
    selectedCategory,
    selectedCity,
    selectedRating,
    featuredOnly,
    verifiedOnly,
    openNow,
  ]);

  // =====================================
  // Clear Filters
  // =====================================

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedCity("");
    setSelectedRating(0);

    setFeaturedOnly(false);
    setVerifiedOnly(false);
    setOpenNow(false);

    setSortBy("recommended");

    setCurrentPage(1);

    setShowAll(false);
  };

  return (
    <SearchContext.Provider
      value={{
        businesses,

        loading,

        error,

        fetchBusinesses,

        filteredBusinesses,

        paginatedBusinesses,

        totalPages,

        businessesPerPage,

        currentPage,
        setCurrentPage,

        searchTerm,
        setSearchTerm,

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

        sortBy,
        setSortBy,

        showAll,
        setShowAll,

        viewMode,
        setViewMode,

        clearFilters,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export function useSearch() {
  const context = useContext(SearchContext);

  if (!context) {
    throw new Error("useSearch must be used inside <SearchProvider>");
  }

  return context;
}