"use client";
import "./SearchResultsClient.css";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { API_ORIGIN } from "@/services/apiConfig";

import {
  FiBriefcase,
  FiTool,
  FiSearch,
  FiMapPin,
  FiPhone,
  FiArrowRight,
  FiCheckCircle,
} from "react-icons/fi";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const DEFAULT_IMAGE = "/images/businesses/automative/car-service-1.jpg";

function getId(item) {
  return item?._id || item?.id || item?.businessId || item?.serviceId || "";
}

function getImage(item) {
  const image =
    item?.logo ||
    item?.image ||
    item?.imageUrl ||
    item?.banner ||
    item?.coverImage ||
    item?.images?.[0];

  if (!image) return DEFAULT_IMAGE;

  if (
    typeof image === "string" &&
    (image.startsWith("http://") || image.startsWith("https://"))
  ) {
    return image;
  }

  if (typeof image === "string" && image.startsWith("/")) {
    return image;
  }

  return `${API_ORIGIN}/${String(image).replace(/^\/+/, "")}`;
}

function getBusinessName(item) {
  return item?.businessName || item?.name || item?.title || "Business";
}

function getServiceName(item) {
  return item?.serviceName || item?.name || item?.title || "Service";
}

function getCategoryName(item) {
  if (typeof item?.category === "string") {
    return item.category;
  }

  return (
    item?.category?.name ||
    item?.category?.title ||
    item?.categoryName ||
    item?.businessType ||
    "General"
  );
}

function getCity(item) {
  return (
    item?.city ||
    item?.location?.city ||
    item?.address?.city ||
    item?.business?.city ||
    "Pune"
  );
}

function getRating(item) {
  const value = item?.rating ?? item?.averageRating ?? item?.ratings ?? 0;

  const number = Number(value);

  return Number.isFinite(number) ? number.toFixed(1) : "0.0";
}

function getBusinessHref(item) {
  const id = getId(item);

  return id ? `/businesses/${encodeURIComponent(String(id))}` : "/businesses";
}

function getServiceHref(item) {
  const slug = item?.slug || item?.serviceSlug || getId(item);

  return slug ? `/services/${encodeURIComponent(String(slug))}` : "/services";
}

function extractArray(payload, key) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.[key])) {
    return payload[key];
  }

  if (Array.isArray(payload?.results)) {
    return payload.results;
  }

  return [];
}

async function fetchLiveData(endpoint) {
  const url = `${API_BASE}${endpoint}`;

  console.log("[BizConnect Search] Fetching:", url);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const text = await response.text();

  let json = {};

  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Invalid JSON response from ${endpoint}`);
  }

  console.log(`[BizConnect Search] ${endpoint} response:`, json);

  if (!response.ok) {
    throw new Error(
      `${endpoint} returned ${response.status}: ${
        json?.message || "API request failed"
      }`,
    );
  }

  return json;
}

export default function SearchResultsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const query = searchParams.get("q") || "";

  const requestedType = searchParams.get("type") || "businesses";

  const type = requestedType === "services" ? "services" : "businesses";

  const [businesses, setBusinesses] = useState([]);
  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCity, setSelectedCity] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [openNow, setOpenNow] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadResults() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        // IMPORTANT:
        // Send the user's actual search to the backend
        if (query.trim()) {
          params.set("search", query.trim());
        }

        // Send selected city to backend
        if (selectedCity.trim()) {
          params.set("city", selectedCity.trim());
        }

        params.set("page", "1");
        params.set("limit", "100");

        const endpoint =
          type === "businesses"
            ? `/businesses?${params.toString()}`
            : `/services?${params.toString()}`;

        const response = await fetchLiveData(endpoint);

        if (cancelled) return;

        if (type === "businesses") {
          setBusinesses(extractArray(response, "businesses"));
        } else {
          setServices(extractArray(response, "services"));
        }
      } catch (err) {
        console.error("[BizConnect Search] API error:", err);

        if (!cancelled) {
          setError(err?.message || "Unable to load live results.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadResults();

    return () => {
      cancelled = true;
    };
  }, [type, query, selectedCity]);

  const activeData = type === "businesses" ? businesses : services;

  const filteredResults = useMemo(() => {
    let result = [...activeData];

    const search = query.trim().toLowerCase();

    /*
     * Local search filtering.
     * This keeps search working even if backend search
     * query parameters differ.
     */
    if (search) {
      result = result.filter((item) => {
        const searchableText =
          type === "businesses"
            ? [
                item?.businessName,
                item?.ownerName,
                item?.category,
                item?.subCategory,
                item?.description,
                item?.address,
                item?.addressLine1,
                item?.city,
                item?.state,
              ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase()
            : [
                item?.serviceName,
                item?.description,
                item?.category?.name,
                item?.category?.title,
                item?.business?.businessName,
                item?.business?.city,
                item?.business?.state,
              ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

        return searchableText.includes(search);
      });
    }

    if (selectedCity) {
      result = result.filter((item) =>
        getCity(item).toLowerCase().includes(selectedCity.toLowerCase()),
      );
    }

    if (verifiedOnly) {
      result = result.filter(
        (item) =>
          item?.isVerified === true ||
          item?.verified === true ||
          item?.verificationStatus === "verified",
      );
    }

    if (openNow) {
      result = result.filter(
        (item) =>
          item?.isOpen === true ||
          item?.openNow === true ||
          String(item?.status || "")
            .toLowerCase()
            .includes("open"),
      );
    }

    return result;
  }, [activeData, query, type, selectedCity, verifiedOnly, openNow]);

  const cities = useMemo(() => {
    const values = activeData.map(getCity).filter(Boolean);

    return [...new Set(values)].sort();
  }, [activeData]);

  const pageTitle = query.trim()
    ? query
    : type === "businesses"
      ? "All Businesses"
      : "All Services";

  function switchType(newType) {
    const params = new URLSearchParams();

    if (query.trim()) {
      params.set("q", query.trim());
    }

    params.set("type", newType);

    router.push(`/search?${params.toString()}`);
  }

  function clearFilters() {
    setSelectedCity("");
    setVerifiedOnly(false);
    setOpenNow(false);
  }

  return (
    <main className="search-results-page">
      {/* TOP SEARCH AREA */}
      <section className="results-search-shell">
        <div className="results-search-inner">
          <Link href="/" className="results-logo">
            <span className="results-logo-icon">📍</span>

            <span>
              <strong>BizConnect</strong>
              <small>INDIA</small>
            </span>
          </Link>

          <div className="results-search-box">
            <FiSearch />

            <input
              value={query}
              readOnly
              placeholder="Search businesses, services..."
            />
          </div>

          <button
            type="button"
            className="results-search-button"
            onClick={() => {
              router.push(`/?search=${encodeURIComponent(query)}`);
            }}
          >
            <FiSearch />
            Search
          </button>
        </div>
      </section>

      {/* MAIN */}
      <section className="results-container">
        {/* TABS */}
        <div className="results-type-tabs">
          <button
            type="button"
            className={
              type === "businesses"
                ? "results-type-tab active"
                : "results-type-tab"
            }
            onClick={() => switchType("businesses")}
          >
            <FiBriefcase />
            Businesses
            <span>
              {type === "businesses"
                ? filteredResults.length
                : businesses.length}
            </span>
          </button>

          <button
            type="button"
            className={
              type === "services"
                ? "results-type-tab active"
                : "results-type-tab"
            }
            onClick={() => switchType("services")}
          >
            <FiTool />
            Services
            <span>
              {type === "services" ? filteredResults.length : services.length}
            </span>
          </button>
        </div>

        {/* BREADCRUMB */}
        <div className="results-breadcrumb">
          <Link href="/">Home</Link>
          <span>›</span>
          <span>Search</span>
          <span>›</span>
          <strong>{pageTitle}</strong>
        </div>

        {/* HEADING */}
        <div className="results-heading">
          <div>
            <h1>
              {pageTitle}
              <span> near Pune, Maharashtra</span>
            </h1>

            <p>
              Showing results for{" "}
              <strong>
                {type === "businesses" ? "Businesses" : "Services"}
              </strong>
            </p>
          </div>

          <div className="results-count">
            {loading ? "Loading..." : `${filteredResults.length} results found`}
          </div>
        </div>

        {/* CONTENT */}
        <div className="results-layout">
          {/* FILTERS */}
          <aside className="results-filters">
            <div className="filter-header">
              <h3>Filters</h3>

              <button type="button" onClick={clearFilters}>
                Clear All
              </button>
            </div>

            <div className="filter-section">
              <h4>Search Type</h4>

              <label>
                <input
                  type="radio"
                  checked={type === "businesses"}
                  onChange={() => switchType("businesses")}
                />
                Businesses
              </label>

              <label>
                <input
                  type="radio"
                  checked={type === "services"}
                  onChange={() => switchType("services")}
                />
                Services
              </label>
            </div>

            <div className="filter-section">
              <h4>Location</h4>

              <label>
                <input
                  type="radio"
                  checked={!selectedCity}
                  onChange={() => setSelectedCity("")}
                />
                All Locations
              </label>

              {cities.map((city) => (
                <label key={city}>
                  <input
                    type="radio"
                    checked={selectedCity === city}
                    onChange={() => setSelectedCity(city)}
                  />
                  {city}
                </label>
              ))}
            </div>

            <div className="filter-section">
              <h4>More Filters</h4>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                />
                Verified Only
              </label>

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={openNow}
                  onChange={(e) => setOpenNow(e.target.checked)}
                />
                Open Now
              </label>
            </div>

            <button
              type="button"
              className="apply-filter-button"
              onClick={() => {}}
            >
              Apply Filters
            </button>

            <button
              type="button"
              className="clear-filter-button"
              onClick={clearFilters}
            >
              Clear All Filters
            </button>
          </aside>

          {/* RESULTS */}
          <section className="results-main">
            <div className="results-toolbar">
              <div>
                <strong>{filteredResults.length}</strong> results
              </div>

              <select defaultValue="relevance">
                <option value="relevance">Sort by: Relevance</option>
                <option value="rating">Rating</option>
                <option value="name">Name</option>
              </select>
            </div>

            {loading && (
              <div className="results-message">Loading live {type}...</div>
            )}

            {!loading && error && (
              <div className="results-error">
                <strong>Unable to load live results</strong>

                <p>{error}</p>

                <button type="button" onClick={() => window.location.reload()}>
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && filteredResults.length === 0 && (
              <div className="results-empty">
                <FiSearch />

                <h3>No {type} found</h3>

                <p>Try another search or remove some filters.</p>
              </div>
            )}

            {!loading && !error && filteredResults.length > 0 && (
              <div className="results-list">
                {filteredResults.map((item) => {
                  const id = getId(item);

                  const name =
                    type === "businesses"
                      ? getBusinessName(item)
                      : getServiceName(item);

                  const href =
                    type === "businesses"
                      ? getBusinessHref(item)
                      : getServiceHref(item);

                  return (
                    <article
                      key={id || `${name}-${Math.random()}`}
                      className="result-card"
                    >
                      <Link href={href} className="result-image-link">
                        <img
                          src={getImage(item)}
                          alt={name}
                          className="result-image"
                          onError={(e) => {
                            e.currentTarget.src = DEFAULT_IMAGE;
                          }}
                        />
                      </Link>

                      <div className="result-content">
                        <div className="result-title-row">
                          <Link href={href} className="result-title">
                            {name}
                          </Link>

                          {(item?.verified || item?.isVerified) && (
                            <FiCheckCircle className="verified-icon" />
                          )}
                        </div>

                        <div className="result-category">
                          {getCategoryName(item)}
                        </div>

                        <div className="result-rating">
                          <span>★</span>
                          {getRating(item)}

                          <small>
                            ({item?.totalReviews || item?.reviews || 0} reviews)
                          </small>
                        </div>

                        <div className="result-location">
                          <FiMapPin />

                          <span>
                            {getCity(item)}
                            {item?.state ? `, ${item.state}` : ""}
                          </span>
                        </div>

                        {type === "businesses" && item?.phone && (
                          <div className="result-phone">
                            <FiPhone />
                            {item.phone || item.mobile}
                          </div>
                        )}

                        {type === "services" && item?.business && (
                          <div className="result-business">
                            <FiBriefcase />
                            {item.business?.businessName ||
                              "BizConnect Business"}
                          </div>
                        )}

                        <p className="result-description">
                          {item?.description ||
                            `Explore ${name} on BizConnect.`}
                        </p>
                      </div>

                      <div className="result-actions">
                        <Link href={href} className="view-details-button">
                          View Details
                          <FiArrowRight />
                        </Link>

                        {type === "businesses" &&
                          (item?.phone || item?.mobile) && (
                            <a
                              href={`tel:${item.phone || item.mobile}`}
                              className="call-button"
                            >
                              <FiPhone />
                              Call
                            </a>
                          )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* MAP PLACEHOLDER */}
          <aside className="results-map">
            <FiMapPin />

            <h3>
              {type === "businesses" ? "Businesses" : "Services"} near Pune
            </h3>

            <p>
              Map results can be connected to your existing map component using
              live result coordinates.
            </p>
          </aside>
        </div>
      </section>
    </main>
  );
}
