"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  FiSearch,
  FiMapPin,
  FiHeart,
  FiPhone,
  FiClock,
  FiChevronDown,
  FiBriefcase,
  FiTool,
  FiEye,
  FiCheckCircle,
} from "react-icons/fi";

import { FaWhatsapp } from "react-icons/fa";

import "./DirectoryPage.css";

const RAW_API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const API_BASE = RAW_API_BASE.replace(/\/$/, "").replace(/\/api$/, "");

const PLACEHOLDER_BUSINESS = "/images/business-placeholder.jpg";

const PLACEHOLDER_SERVICE = "/images/service-placeholder.jpg";

function getBusinessImage(item) {
  return (
    item?.coverImage ||
    item?.banner ||
    item?.logo ||
    item?.image ||
    PLACEHOLDER_BUSINESS
  );
}

function getServiceImage(item) {
  return item?.image || item?.images?.[0] || PLACEHOLDER_SERVICE;
}

function normalizeCategory(category) {
  if (!category) return "General";

  if (typeof category === "string") {
    return category;
  }

  return category.name || "General";
}

function normalizeBusiness(item) {
  return {
    id: item?._id || item?.id,
    name: item?.businessName || item?.name || "Business",

    category: normalizeCategory(item?.category),

    subCategory: item?.subCategory || item?.subcategory || "",

    description: item?.description || "Local business available on BizConnect.",

    city: item?.city || item?.address?.city || "India",

    state: item?.state || item?.address?.state || "",

    address:
      item?.addressLine1 || item?.address || "Address available on profile",

    phone: item?.mobile || item?.phone || item?.alternateMobile || "",

    rating: Number(item?.rating ?? item?.averageRating ?? 0),

    reviews: Number(
      item?.totalReviews ?? item?.reviews ?? item?.reviewCount ?? 0,
    ),

    image: getBusinessImage(item),

    verified: item?.verified === true || item?.isVerified === true,

    featured: item?.featured === true,

    slug:
      item?.slug ||
      String(item?.businessName || "business")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, ""),
  };
}

function normalizeService(item) {
  const categoryName =
    typeof item?.category === "object" ? item.category?.name : item?.category;

  return {
    id: item?._id || item?.id,

    name: item?.serviceName || item?.name || item?.title || "Service",

    slug:
      item?.slug ||
      item?.serviceSlug ||
      String(item?.serviceName || item?.name || item?.title || "service")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, ""),

    category: categoryName || "General",

    description:
      item?.description || "Professional service available on BizConnect.",

    city: item?.business?.city || item?.city || item?.location?.city || "India",

    state: item?.business?.state || item?.state || item?.location?.state || "",

    address:
      item?.business?.address ||
      item?.address ||
      item?.addressLine1 ||
      "Location available on profile",

    phone:
      item?.business?.mobile ||
      item?.business?.phone ||
      item?.mobile ||
      item?.phone ||
      "",

    rating: Number(item?.rating ?? 0),

    reviews: Number(item?.reviews ?? item?.reviewCount ?? 0),

    price: item?.price ?? null,

    priceUnit: item?.priceUnit || "Starting",

    image: getServiceImage(item),

    verified: item?.verified === true || item?.business?.verified === true,

    businessId: item?.business?._id || item?.business?.id || null,
  };
}

function extractArray(response) {
  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.businesses)) {
    return response.businesses;
  }

  if (Array.isArray(response?.services)) {
    return response.services;
  }

  if (Array.isArray(response?.results)) {
    return response.results;
  }

  if (Array.isArray(response?.items)) {
    return response.items;
  }

  return [];
}

export default function DirectoryPage({ type = "businesses" }) {
  const searchParams = useSearchParams();

  const initialQuery =
    searchParams.get("q") || searchParams.get("search") || "";

  const initialCity =
    searchParams.get("city") || searchParams.get("location") || "Pune";

  const isBusiness = type === "businesses";

  const [search, setSearch] = useState(initialQuery);
  const [city, setCity] = useState(initialCity);

  const [items, setItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [sort, setSort] = useState("relevance");

  const [category, setCategory] = useState("");

  const [page, setPage] = useState(1);

  const [viewMode, setViewMode] = useState("list");

  const [locationLoading, setLocationLoading] = useState(false);

  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    setSearch(initialQuery);
    setCity(initialCity);
  }, [initialQuery, initialCity]);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const endpoint = isBusiness
        ? `${API_BASE}/api/businesses`
        : `${API_BASE}/api/services`;

      const params = new URLSearchParams();

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (city && city !== "Current Location") {
        params.set("city", city);
      }

      params.set("page", "1");
      params.set("limit", "100");

      const response = await fetch(`${endpoint}?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`API request failed with ${response.status}`);
      }

      const json = await response.json();

      const raw = extractArray(json);

      const normalized = isBusiness
        ? raw.map(normalizeBusiness)
        : raw.map(normalizeService);

      setItems(normalized);
      setPage(1);
    } catch (err) {
      console.error(`${type} listing error:`, err);

      setItems([]);
      setError(
        `Unable to load ${type}. Please check that the backend is running.`,
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();

    // We intentionally reload when the directory type/query/city changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, searchParams.toString()]);

  const categories = useMemo(() => {
    const values = items.map((item) => item.category).filter(Boolean);

    return [...new Set(values)];
  }, [items]);

  const filteredItems = useMemo(() => {
    let result = [...items];

    if (category) {
      result = result.filter((item) => item.category === category);
    }

    if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sort === "price" && !isBusiness) {
      result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    }

    return result;
  }, [items, category, sort, isBusiness]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredItems.length / ITEMS_PER_PAGE),
  );

  const visibleItems = filteredItems.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const handleSearchSubmit = (event) => {
    event.preventDefault();

    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("q", search.trim());
    }

    if (city && city !== "Current Location") {
      params.set("city", city);
    }

    window.history.replaceState(null, "", `/${type}?${params.toString()}`);

    loadData();
  };

  const handleLocation = () => {
    if (!navigator.geolocation) {
      alert("Location is not supported by this browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(4);

        const lng = position.coords.longitude.toFixed(4);

        setCity(`${lat}, ${lng}`);
        setLocationLoading(false);
      },
      () => {
        setLocationLoading(false);

        alert("Unable to get your current location.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      },
    );
  };

  const heading = isBusiness ? "Businesses" : "Services";

  const singular = isBusiness ? "business" : "service";

  return (
    <main className="directory-page">
      {/* SEARCH TOOLBAR */}

      <section className="directory-toolbar">
        <form className="directory-search-form" onSubmit={handleSearchSubmit}>
          <div className="directory-search-input">
            <FiSearch />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                isBusiness ? "Search businesses..." : "Search services..."
              }
            />
          </div>

          <button
            type="button"
            className="directory-location"
            onClick={handleLocation}
          >
            <FiMapPin />

            <span>{locationLoading ? "Getting location..." : city}</span>

            <FiChevronDown />
          </button>

          <button type="submit" className="directory-search-button">
            <FiSearch />
            Search
          </button>
        </form>

        <div className="directory-popular">
          <strong>Popular Searches:</strong>

          {categories.slice(0, 8).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setCategory(item);
                setPage(1);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {/* BREADCRUMB */}

      <div className="directory-breadcrumb">
        <Link href="/">Home</Link>
        <span>›</span>
        <span>{heading}</span>
      </div>

      {/* HEADING */}

      <section className="directory-heading">
        <div>
          <h1>
            {search ? `${search} ` : `Explore `}
            <span>{heading}</span>
            {city ? (
              <>
                {" "}
                near <strong>{city}</strong>
              </>
            ) : null}
          </h1>

          <p>
            Showing results for <strong>{heading}</strong>
          </p>
        </div>

        <div className="directory-count">
          {filteredItems.length} results found
        </div>
      </section>

      {/* TYPE TABS */}

      <div className="directory-tabs">
        <Link
          href={`/businesses${
            search ? `?q=${encodeURIComponent(search)}` : ""
          }`}
          className={isBusiness ? "active" : ""}
        >
          <FiBriefcase />
          Businesses
        </Link>

        <Link
          href={`/services${search ? `?q=${encodeURIComponent(search)}` : ""}`}
          className={!isBusiness ? "active" : ""}
        >
          <FiTool />
          Services
        </Link>
      </div>

      {/* MAIN */}

      <section className="directory-layout">
        {/* FILTER */}

        <aside className="directory-sidebar">
          <div className="filter-heading">
            <h3>Filters</h3>

            <button
              type="button"
              onClick={() => {
                setCategory("");
                setSort("relevance");
                setPage(1);
              }}
            >
              Clear All
            </button>
          </div>

          <div className="filter-section">
            <h4>Search Type</h4>

            <label>
              <input type="radio" checked readOnly />
              {isBusiness ? "Businesses" : "Services"} ({filteredItems.length})
            </label>
          </div>

          <div className="filter-section">
            <h4>Category</h4>

            {categories.length === 0 ? (
              <p className="filter-empty">No categories available</p>
            ) : (
              categories.map((item) => (
                <label key={item}>
                  <input
                    type="radio"
                    name="directory-category"
                    checked={category === item}
                    onChange={() => {
                      setCategory(item);
                      setPage(1);
                    }}
                  />
                  {item}
                </label>
              ))
            )}
          </div>

          {!isBusiness && (
            <div className="filter-section">
              <h4>Service Price</h4>

              <label>
                <input
                  type="radio"
                  name="price"
                  onChange={() => setSort("price")}
                />
                Lowest Price
              </label>
            </div>
          )}

          <button
            type="button"
            className="apply-filter"
            onClick={() => setPage(1)}
          >
            Apply Filters
          </button>

          <button
            type="button"
            className="clear-filter"
            onClick={() => {
              setCategory("");
              setSort("relevance");
              setPage(1);
            }}
          >
            Clear All Filters
          </button>
        </aside>

        {/* RESULTS */}

        <section className="directory-results">
          <div className="results-toolbar">
            <div>
              <strong>{filteredItems.length}</strong> {singular}
              {filteredItems.length !== 1 ? "s" : ""} found
            </div>

            <div className="results-controls">
              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
              >
                <option value="relevance">Sort by: Relevance</option>

                <option value="rating">Highest Rated</option>

                {!isBusiness && <option value="price">Lowest Price</option>}

                <option value="name">Name A-Z</option>
              </select>

              <button
                type="button"
                className={viewMode === "list" ? "view-active" : ""}
                onClick={() => setViewMode("list")}
              >
                List View
              </button>

              <button
                type="button"
                className={viewMode === "grid" ? "view-active" : ""}
                onClick={() => setViewMode("grid")}
              >
                Grid View
              </button>
            </div>
          </div>

          {loading && (
            <div className="directory-message">
              Loading live {heading.toLowerCase()}...
            </div>
          )}

          {!loading && error && (
            <div className="directory-message error">
              <strong>Unable to load data.</strong>
              <br />
              {error}
              <br />
              <button type="button" onClick={loadData}>
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && visibleItems.length === 0 && (
            <div className="directory-message">
              <h3>No {heading} found</h3>

              <p>Try another search or remove the filters.</p>
            </div>
          )}

          {!loading && !error && visibleItems.length > 0 && (
            <div
              className={
                viewMode === "grid"
                  ? "directory-cards grid-view"
                  : "directory-cards"
              }
            >
              {visibleItems.map((item) =>
                isBusiness ? (
                  <BusinessCard key={item.id} item={item} />
                ) : (
                  <ServiceCard key={item.id} item={item} />
                ),
              )}
            </div>
          )}

          {/* PAGINATION */}

          {!loading && !error && totalPages > 1 && (
            <div className="directory-pagination">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((previous) => previous - 1)}
              >
                ‹
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    type="button"
                    key={number}
                    className={page === number ? "active" : ""}
                    onClick={() => setPage(number)}
                  >
                    {number}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((previous) => previous + 1)}
              >
                ›
              </button>
            </div>
          )}
        </section>

        {/* MAP PLACEHOLDER */}

        <aside className="directory-map">
          <div className="map-placeholder">
            <FiMapPin />

            <strong>
              {isBusiness ? "Business Locations" : "Service Locations"}
            </strong>

            <span>Map integration can use the same live {singular} data.</span>

            <small>{city}</small>
          </div>
        </aside>
      </section>
    </main>
  );
}

function BusinessCard({ item }) {
  return (
    <article className="directory-card">
      <div className="directory-card-image">
        <img
          src={item.image}
          alt={item.name}
          onError={(event) => {
            event.currentTarget.src = PLACEHOLDER_BUSINESS;
          }}
        />

        {item.featured && <span className="featured">Featured</span>}

        <button
          type="button"
          className="heart-button"
          aria-label="Add to favourites"
        >
          <FiHeart />
        </button>
      </div>

      <div className="directory-card-content">
        <div className="card-title-row">
          <h2>{item.name}</h2>

          {item.verified && <FiCheckCircle className="verified-icon" />}
        </div>

        <div className="rating-row">
          <span>⭐ {item.rating.toFixed(1)}</span>
          <small>({item.reviews})</small>
          <span>•</span>
          <span>{item.category}</span>
        </div>

        <div className="open-row">
          <span>Open Now</span>
          <small>
            <FiClock />
            Business profile
          </small>
        </div>

        <div className="location-row">
          <FiMapPin />
          <span>
            {item.address}, {item.city}
          </span>
        </div>

        <p className="directory-description">{item.description}</p>

        <div className="card-tags">
          {item.subCategory && <span>{item.subCategory}</span>}

          <span>{item.category}</span>
        </div>
      </div>

      <div className="directory-actions">
        {item.phone && (
          <a href={`tel:${item.phone}`} className="action-call">
            <FiPhone />
            Call
          </a>
        )}

        {item.phone && (
          <a
            href={`https://wa.me/${String(item.phone).replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="action-whatsapp"
          >
            <FaWhatsapp />
            WhatsApp
          </a>
        )}

        <Link href={`/businesses/${item.id}`} className="action-details">
          <FiEye />
          View Details
        </Link>
      </div>
    </article>
  );
}

function ServiceCard({ item }) {
  return (
    <article className="directory-card">
      <div className="directory-card-image">
        <img
          src={item.image}
          alt={item.name}
          onError={(event) => {
            event.currentTarget.src = PLACEHOLDER_SERVICE;
          }}
        />

        <button
          type="button"
          className="heart-button"
          aria-label="Add to favourites"
        >
          <FiHeart />
        </button>
      </div>

      <div className="directory-card-content">
        <div className="card-title-row">
          <h2>{item.name}</h2>

          {item.verified && <FiCheckCircle className="verified-icon" />}
        </div>

        <div className="rating-row">
          <span>⭐ {item.rating.toFixed(1)}</span>
          <small>({item.reviews})</small>
          <span>•</span>
          <span>{item.category}</span>
        </div>

        <div className="open-row">
          <span>Available</span>
          <small>
            <FiTool />
            Professional Service
          </small>
        </div>

        <div className="location-row">
          <FiMapPin />
          <span>
            {item.address}, {item.city}
          </span>
        </div>

        <p className="directory-description">{item.description}</p>

        <div className="card-tags">
          <span>{item.category}</span>

          {item.price !== null && item.price !== undefined && (
            <span>
              {item.priceUnit} ₹{item.price}
            </span>
          )}
        </div>
      </div>

      <div className="directory-actions">
        {item.phone && (
          <a href={`tel:${item.phone}`} className="action-call">
            <FiPhone />
            Call
          </a>
        )}

        <Link href={`/services/${item.slug}`} className="action-details">
          <FiEye />
          View Details
        </Link>
      </div>
    </article>
  );
}
