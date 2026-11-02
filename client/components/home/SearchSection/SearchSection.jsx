"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiSearch,
  FiMapPin,
  FiBriefcase,
  FiTool,
  FiShoppingBag,
} from "react-icons/fi";

import api from "@/services/api";
import "./SearchSection.css";

const FALLBACK_TRENDING = [
  "Car Services",
  "Dentist",
  "Restaurants",
  "Tiles",
  "Interior Designer",
  "AC Repair",
  "Laptop",
  "Salon",
  "Hotel",
  "Hospital",
];

const getArray = (response) => {
  const payload = response?.data;

  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.businesses)) {
    return payload.businesses;
  }

  if (Array.isArray(payload?.services)) {
    return payload.services;
  }

  if (Array.isArray(payload?.results)) {
    return payload.results;
  }

  return [];
};

const getBusinessName = (item) =>
  item?.businessName || item?.name || item?.title || "";

const getServiceName = (item) =>
  item?.serviceName || item?.name || item?.title || "";

const getCategoryName = (item) => {
  if (typeof item?.category === "string") {
    return item.category;
  }

  return (
    item?.category?.name || item?.category?.title || item?.categoryName || ""
  );
};

const cleanText = (value) =>
  String(value || "")
    .replace(/\s+/g, " ")
    .trim();

export default function SearchSection() {
  const router = useRouter();

  const [activeType, setActiveType] = useState("businesses");
  const [searchText, setSearchText] = useState("");

  const [businesses, setBusinesses] = useState([]);
  const [services, setServices] = useState([]);

  const [loadingData, setLoadingData] = useState(true);

  // Restore a search term when the user returns from the results page.
  useEffect(() => {
    const initialSearch = new URLSearchParams(window.location.search).get("search");
    if (initialSearch) setSearchText(initialSearch);
  }, []);

  /*
   * Load REAL backend data once.
   *
   * This is only used to build the trending/search suggestions.
   * Actual search is performed by /search.
   */
  useEffect(() => {
    let cancelled = false;

    const loadSearchData = async () => {
      try {
        setLoadingData(true);

        const [businessResponse, serviceResponse] = await Promise.allSettled([
          api.get("/businesses", {
            params: {
              limit: 1000,
            },
          }),

          api.get("/services", {
            params: {
              limit: 1000,
            },
          }),
        ]);

        if (cancelled) return;

        if (businessResponse.status === "fulfilled") {
          setBusinesses(getArray(businessResponse.value));
        } else {
          setBusinesses([]);
        }

        if (serviceResponse.status === "fulfilled") {
          setServices(getArray(serviceResponse.value));
        } else {
          setServices([]);
        }
      } catch (error) {
        console.error("Home search data error:", error);

        if (!cancelled) {
          setBusinesses([]);
          setServices([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingData(false);
        }
      }
    };

    loadSearchData();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
   * Build suggestions ONLY from actual backend records.
   *
   * Example:
   * If "Dentist" exists in the database,
   * it can appear.
   *
   * If "Car Services" has no matching live data,
   * it will not appear.
   */
  const availableTrending = useMemo(() => {
    const source = activeType === "businesses" ? businesses : services;

    const values = [];

    source.forEach((item) => {
      if (activeType === "businesses") {
        const businessName = cleanText(getBusinessName(item));
        const category = cleanText(getCategoryName(item));
        const subCategory = cleanText(item?.subCategory);

        if (businessName) values.push(businessName);
        if (category) values.push(category);
        if (subCategory) values.push(subCategory);
      } else {
        const serviceName = cleanText(getServiceName(item));
        const category = cleanText(getCategoryName(item));

        if (serviceName) values.push(serviceName);
        if (category) values.push(category);
      }
    });

    /*
     * Match against the designed trending words where possible.
     * This keeps the UI clean while ensuring the suggestion
     * actually exists in backend data.
     */
    const matched = FALLBACK_TRENDING.filter((trend) => {
      const trendLower = trend.toLowerCase();

      return values.some((value) => {
        const valueLower = value.toLowerCase();

        return (
          valueLower.includes(trendLower) || trendLower.includes(valueLower)
        );
      });
    });

    /*
     * If none of the predefined suggestions exists,
     * show real database values instead.
     */
    if (matched.length > 0) {
      return matched.slice(0, 10);
    }

    return [...new Set(values)].filter(Boolean).slice(0, 10);
  }, [activeType, businesses, services]);

  const handleTabChange = (type) => {
    setActiveType(type);

    /*
     * The user asked that clicking Businesses / Services
     * should take them to the corresponding listing/search
     * page instead of scrolling the home page.
     *
     * Products are intentionally left for the next phase.
     */
    if (type === "businesses") {
      router.push("/search?type=businesses");
      return;
    }

    if (type === "services") {
      router.push("/search?type=services");
      return;
    }
  };

  const handleSearch = () => {
    const query = searchText.trim();

    /*
     * Empty search:
     * open the selected live listing.
     */
    if (!query) {
      router.push(`/search?type=${activeType}`);
      return;
    }

    router.push(`/search?q=${encodeURIComponent(query)}&type=${activeType}`);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSearch();
    }
  };

  const handleTrendingClick = (value) => {
    setSearchText(value);

    router.push(`/search?q=${encodeURIComponent(value)}&type=${activeType}`);
  };

  return (
    <section className="search-section">
      <div className="search-card">
        {/* ================================
            SEARCH TYPE TABS
        ================================= */}
        <div className="search-tabs">
          <button
            type="button"
            className={activeType === "businesses" ? "active" : ""}
            onClick={() => handleTabChange("businesses")}
          >
            <FiBriefcase />
            Businesses
          </button>

          <button
            type="button"
            className={activeType === "services" ? "active" : ""}
            onClick={() => handleTabChange("services")}
          >
            <FiTool />
            Services
          </button>

          <button
            type="button"
            className={activeType === "products" ? "active" : ""}
            onClick={() => {
              setActiveType("products");
              router.push("/products");
            }}
          >
            <FiShoppingBag />
            Products
          </button>
        </div>

        {/* ================================
            SEARCH ROW
        ================================= */}
        <div className="search-row">
          <div className="search-input">
            <FiSearch className="search-icon" />

            <input
              type="text"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                activeType === "services"
                  ? "Search services..."
                  : activeType === "products"
                    ? "Search products..."
                    : "Search businesses..."
              }
              aria-label={`Search ${activeType}`}
            />
          </div>

          <button
            type="button"
            className="location-box"
            onClick={() => {
              /*
               * Location functionality can be connected
               * to browser geolocation/backend later.
               */
              if (!navigator.geolocation) {
                return;
              }

              navigator.geolocation.getCurrentPosition(
                (position) => {
                  console.log(
                    "Current location:",
                    position.coords.latitude,
                    position.coords.longitude,
                  );
                },
                (error) => {
                  console.warn("Location permission denied:", error);
                },
              );
            }}
          >
            <FiMapPin />
            <span>Current Location</span>
          </button>

          <button
            type="button"
            className="search-btn"
            onClick={handleSearch}
            disabled={loadingData && false}
          >
            <FiSearch />
            Search
          </button>
        </div>

        {/* ================================
            TRENDING / LIVE SUGGESTIONS
        ================================= */}
        <div className="trending-searches">
          <span>Trending Searches:</span>

          {availableTrending.length > 0 ? (
            availableTrending.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => handleTrendingClick(item)}
              >
                {item}
              </button>
            ))
          ) : (
            <small className="no-trending-results">
              No {activeType} available yet
            </small>
          )}
        </div>
      </div>
    </section>
  );
}
