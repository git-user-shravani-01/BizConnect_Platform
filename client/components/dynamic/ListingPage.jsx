"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Star,
  CheckCircle2,
  Heart,
  ShoppingCart,
  SlidersHorizontal,
} from "lucide-react";

import api from "@/services/api";
import { useCart } from "@/context/CartContext";

import "./ListingPage.css";

const unwrap = (response) => {
  const body = response?.data;

  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;

  return body?.data || [];
};

const idOf = (item) => String(item?._id || item?.id || "");

const productImage = (product) => {
  if (product?.images?.length) {
    return product.images[0];
  }

  if (product?.image) {
    return product.image;
  }

  return "/images/businesses/default-business.jpg";
};

const productName = (product) =>
  product?.productName || product?.name || product?.title || "Product";

const businessName = (product) => {
  if (typeof product?.business === "object") {
    return (
      product.business.businessName ||
      product.business.name ||
      "BizConnect Business"
    );
  }

  return product?.businessName || "BizConnect Business";
};

const calculateDiscount = (product) => {
  if (product?.discount > 0) {
    return Math.round(product.discount);
  }

  const price = Number(product?.price || 0);
  const originalPrice = Number(product?.originalPrice || 0);

  if (originalPrice > price && price > 0) {
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  }

  return 0;
};

export default function ListingPage({ type }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("relevance");

  const { addToCart } = useCart();

  const isProducts = type === "products";

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);

        const params = new URLSearchParams({
          page: String(page),
          limit: isProducts ? "20" : "12",
        });

        if (query.trim()) {
          params.set("search", query.trim());
        }

        if (city.trim() && type === "businesses") {
          params.set("city", city.trim());
        }

        if (sort !== "relevance") {
          params.set("sort", sort);
        }

        const response = await api.get(`/${type}?${params.toString()}`);

        if (!active) return;

        setItems(unwrap(response));

        setTotalPages(
          Number(
            response?.data?.pagination?.totalPages ||
              response?.data?.stats?.pagination?.totalPages ||
              1,
          ),
        );
      } catch (error) {
        console.error(`Failed to load ${type}:`, error);

        if (active) {
          setItems([]);
          setTotalPages(1);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [type, page, query, city, sort, isProducts]);

  const handleAddToCart = (event, product) => {
    event.preventDefault();
    event.stopPropagation();

    addToCart(product, 1);
  };

  if (isProducts) {
    return (
      <main className="products-page">
        {/* ================= HEADER ================= */}

        <section className="products-top">
          <div className="products-breadcrumb">
            Home <span>›</span> Products
          </div>

          <div className="products-heading-row">
            <div>
              <h1>All Products</h1>

              <p>Discover quality products from trusted businesses near you.</p>
            </div>

            <div className="products-result-sort">
              <span>
                {loading ? "Loading..." : `Showing ${items.length} products`}
              </span>

              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
              >
                <option value="relevance">Sort by: Relevance</option>

                <option value="priceLow">Price: Low to High</option>

                <option value="priceHigh">Price: High to Low</option>

                <option value="rating">Rating</option>
              </select>
            </div>
          </div>

          {/* ================= SEARCH ================= */}

          <div className="products-search-box">
            <Search size={20} />

            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search for products, brands or businesses..."
            />

            <button
              onClick={() => {
                setPage(1);
              }}
            >
              Search
            </button>
          </div>
        </section>

        {/* ================= MAIN ================= */}

        <section className="products-content">
          {/* ================= FILTER SIDEBAR ================= */}

          <aside className="products-filters">
            <div className="filter-title">
              <strong>Filters</strong>

              <button
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
              >
                Clear All
              </button>
            </div>

            <div className="filter-section">
              <div className="filter-heading">
                Category
                <span>⌃</span>
              </div>

              <label>
                <input type="checkbox" />
                Mobiles & Tablets
              </label>

              <label>
                <input type="checkbox" />
                Electronics
              </label>

              <label>
                <input type="checkbox" />
                Home & Kitchen
              </label>

              <label>
                <input type="checkbox" />
                Fashion
              </label>

              <label>
                <input type="checkbox" />
                Beauty & Personal Care
              </label>

              <label>
                <input type="checkbox" />
                Sports & Fitness
              </label>

              <label>
                <input type="checkbox" />
                Books & Stationery
              </label>
            </div>

            <div className="filter-section">
              <div className="filter-heading">
                Price Range
                <span>⌃</span>
              </div>

              <div className="price-inputs">
                <input placeholder="₹ Min" />
                <input placeholder="₹ Max" />
              </div>
            </div>

            <div className="filter-section">
              <div className="filter-heading">
                Rating
                <span>⌃</span>
              </div>

              <label>
                <input type="checkbox" />
                ⭐⭐⭐⭐⭐ & Above
              </label>

              <label>
                <input type="checkbox" />
                ⭐⭐⭐⭐ & Above
              </label>

              <label>
                <input type="checkbox" />
                ⭐⭐⭐ & Above
              </label>
            </div>

            <div className="filter-section">
              <div className="filter-heading">
                Availability
                <span>⌃</span>
              </div>

              <label>
                <input type="checkbox" />
                In Stock
              </label>

              <label>
                <input type="checkbox" />
                Out of Stock
              </label>
            </div>
          </aside>

          {/* ================= PRODUCTS ================= */}

          <div className="products-area">
            {loading ? (
              <div className="products-state">Loading products...</div>
            ) : items.length === 0 ? (
              <div className="products-state">
                <ShoppingCart size={45} />

                <h2>No products found</h2>

                <p>Try searching for another product or brand.</p>
              </div>
            ) : (
              <div className="products-grid">
                {items.map((product) => {
                  const id = idOf(product);

                  const name = productName(product);

                  const image = productImage(product);

                  const price = Number(product?.price || 0);

                  const originalPrice = Number(product?.originalPrice || 0);

                  const discount = calculateDiscount(product);

                  const rating = Number(product?.rating || 0);

                  const reviews = Number(product?.reviews || 0);

                  const business = businessName(product);

                  const slug = product?.slug || id;

                  const href = `/products/${slug}`;

                  return (
                    <Link href={href} key={id} className="product-card">
                      {/* IMAGE */}

                      <div className="product-image-wrapper">
                        {product?.bestSeller && (
                          <span className="product-badge">Best Seller</span>
                        )}

                        {!product?.bestSeller && product?.newArrival && (
                          <span className="product-badge">New</span>
                        )}

                        {!product?.bestSeller &&
                          !product?.newArrival &&
                          discount > 0 && (
                            <span className="product-badge">
                              {discount}% OFF
                            </span>
                          )}

                        <button
                          className="product-wishlist"
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                          }}
                          aria-label="Save product"
                        >
                          <Heart size={19} />
                        </button>

                        <img src={image} alt={name} />
                      </div>

                      {/* DETAILS */}

                      <div className="product-card-body">
                        <h2 className="product-name">{name}</h2>

                        {rating > 0 && (
                          <div className="product-rating">
                            <span>
                              <Star size={14} fill="currentColor" />

                              {rating.toFixed(1)}
                            </span>

                            {reviews > 0 && <small>({reviews})</small>}
                          </div>
                        )}

                        <div className="product-price-row">
                          <strong>₹{price.toLocaleString("en-IN")}</strong>

                          {originalPrice > price && (
                            <del>₹{originalPrice.toLocaleString("en-IN")}</del>
                          )}

                          {discount > 0 && <span>{discount}% OFF</span>}
                        </div>

                        <div className="product-business">
                          <span>{business}</span>

                          {product?.business?.verified && (
                            <CheckCircle2 size={14} />
                          )}
                        </div>

                        {(product?.city || product?.state) && (
                          <div className="product-location">
                            <MapPin size={13} />

                            {[product.city, product.state]
                              .filter(Boolean)
                              .join(", ")}
                          </div>
                        )}

                        <button
                          className="add-cart-button"
                          onClick={(event) => handleAddToCart(event, product)}
                        >
                          <ShoppingCart size={17} />
                          Add to Cart
                        </button>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* ================= PAGINATION ================= */}

            {totalPages > 1 && (
              <div className="products-pagination">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  ‹
                </button>

                <span>{page}</span>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  ›
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    );
  }

  /* =====================================================
     EXISTING BUSINESS / OTHER LISTINGS
  ===================================================== */

  return (
    <main className="listing-shell">
      <div className="listing-container">
        <header className="listing-header">
          <span>BizConnect India</span>

          <h1>Explore {type}</h1>

          <p>Discover real listings from the BizConnect platform.</p>
        </header>

        <section className="listing-search">
          <div className="listing-input">
            <Search size={19} />

            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={`Search ${type}...`}
            />
          </div>

          {type === "businesses" && (
            <div className="listing-input">
              <MapPin size={19} />

              <input
                value={city}
                onChange={(event) => {
                  setCity(event.target.value);
                  setPage(1);
                }}
                placeholder="City"
              />
            </div>
          )}

          <button onClick={() => setPage(1)}>Search</button>
        </section>

        {loading ? (
          <div className="listing-state">Loading {type}...</div>
        ) : items.length ? (
          <div className="listing-grid">
            {items.map((item) => {
              const id = idOf(item);

              const name =
                item.businessName ||
                item.serviceName ||
                item.name ||
                item.title ||
                "BizConnect Listing";

              const href = `/${type}/${item.slug || id}`;

              const rating = Number(item.rating || item.averageRating || 0);

              return (
                <Link href={href} key={id} className="listing-card">
                  <img src={productImage(item)} alt={name} />

                  <div className="listing-card-body">
                    <div className="listing-title-row">
                      <h2>{name}</h2>

                      {(item.isVerified || item.verified) && (
                        <CheckCircle2 size={17} />
                      )}
                    </div>

                    {rating > 0 && (
                      <div className="listing-rating">
                        <Star size={16} fill="currentColor" />

                        {rating.toFixed(1)}
                      </div>
                    )}

                    {(item.city || item.state) && (
                      <div className="listing-location">
                        <MapPin size={15} />

                        {[item.city, item.state].filter(Boolean).join(", ")}
                      </div>
                    )}

                    <span className="listing-link">View details →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="listing-state">
            <h2>No {type} found</h2>

            <p>Try another search.</p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="listing-pagination">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
