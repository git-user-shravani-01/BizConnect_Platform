"use client";

import { createContext, useContext, useMemo, useState, useEffect } from "react";


import api from "@/services/api";

const SearchContext = createContext(null);

export function SearchProvider({ children }) {


  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const syncSearchFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setSearchTerm(params.get("q") || "");
    };

    syncSearchFromUrl();
    window.addEventListener("popstate", syncSearchFromUrl);

    return () => {
      window.removeEventListener("popstate", syncSearchFromUrl);
    };
  }, []);

  const [selectedCategory, setSelectedCategory] = useState("");

  const [selectedCity, setSelectedCity] = useState("");

  const [selectedRating, setSelectedRating] = useState(0);

  const [featuredOnly, setFeaturedOnly] = useState(false);

  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [openNow, setOpenNow] = useState(false);

  const [sortBy, setSortBy] = useState("recommended");

  const [viewMode, setViewMode] = useState("list");

  const [showAll, setShowAll] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);

  const businessesPerPage = 6;

  const fetchBusinesses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/businesses");

      const rawData = Array.isArray(response?.data?.data)
        ? response.data.data
        : Array.isArray(response?.data)
          ? response.data
          : [];

      const formattedBusinesses = rawData.map((business, index) => ({
        id: business._id || business.id || index,

        ...business,

        businessName: business.businessName || business.name || "Business",

        category:
          business.category?.name ||
          business.categoryName ||
          business.category ||
          "",

        city: business.city || "",

        reviews: business.totalReviews || business.reviews || 0,

        rating: Number(business.rating || business.averageRating || 0),

        featured: Boolean(
          business.featured || business.isFeatured || business.verified,
        ),

        verified: Boolean(business.verified || business.isVerified),

        open: typeof business.open === "boolean" ? business.open : true,

        distance: business.distance || "0",

        closingTime: business.closingTime || "8:00 PM",

        phone: business.phone || business.mobile || "",

        slug: business.slug || business._id || business.id || "",

        offer: business.offer || "",

        services: Array.isArray(business.services) ? business.services : [],
      }));

      setBusinesses(formattedBusinesses);
    } catch (err) {
      console.error("Search businesses error:", err);

      setError("Failed to load businesses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const filteredBusinesses = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    let results = businesses.filter((business) => {
      const name = String(business.businessName || "").toLowerCase();

      const category = String(business.category || "").toLowerCase();

      const city = String(business.city || "").toLowerCase();

      const matchesSearch =
        !search ||
        name.includes(search) ||
        category.includes(search) ||
        city.includes(search);

      const matchesCategory =
        !selectedCategory || category === selectedCategory.toLowerCase();

      const matchesCity =
        !selectedCity || city.includes(selectedCity.toLowerCase());

      const matchesRating =
        selectedRating === 0 || Number(business.rating || 0) >= selectedRating;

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
        results.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
        break;

      case "reviews":
        results.sort((a, b) => Number(b.reviews || 0) - Number(a.reviews || 0));
        break;

      case "distance":
        results.sort(
          (a, b) => parseFloat(a.distance || 0) - parseFloat(b.distance || 0),
        );
        break;

      case "name":
        results.sort((a, b) =>
          String(a.businessName || "").localeCompare(
            String(b.businessName || ""),
          ),
        );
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

  const totalPages = Math.ceil(filteredBusinesses.length / businessesPerPage);

  const paginatedBusinesses = filteredBusinesses.slice(
    (currentPage - 1) * businessesPerPage,

    currentPage * businessesPerPage,
  );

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
