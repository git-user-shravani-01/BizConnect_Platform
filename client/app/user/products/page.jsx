"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FiSearch,
  FiChevronDown,
  FiHeart,
  FiShoppingCart,
  FiEye,
  FiStar,
  FiSliders,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import "./ProductsPage.css";
import { apiUrl } from "@/services/apiConfig";

const API_URL = apiUrl("/products");

export default function UserProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [sort, setSort] = useState("Featured");
  const [currentPage, setCurrentPage] = useState(1);

  const PRODUCTS_PER_PAGE = 8;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to load products.");
        }

        const result = await response.json();

        if (!result?.success) {
          throw new Error(result?.message || "Unable to load products.");
        }

        setProducts(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        console.error("Products Error:", err);
        setError(err.message || "Unable to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const names = products
      .map((product) => {
        if (typeof product.category === "object") {
          return product.category?.name || product.category?.categoryName || "";
        }

        return product.category || "";
      })
      .filter(Boolean);

    return ["All Categories", ...new Set(names)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const searchValue = search.trim().toLowerCase();

    if (searchValue) {
      result = result.filter((product) => {
        const name = String(product.productName || "").toLowerCase();
        const brand = String(product.brand || "").toLowerCase();
        const sku = String(product.sku || "").toLowerCase();

        return (
          name.includes(searchValue) ||
          brand.includes(searchValue) ||
          sku.includes(searchValue)
        );
      });
    }

    if (category !== "All Categories") {
      result = result.filter((product) => {
        const productCategory =
          typeof product.category === "object"
            ? product.category?.name || product.category?.categoryName || ""
            : product.category || "";

        return productCategory === category;
      });
    }

    if (sort === "Price: Low to High") {
      result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    }

    if (sort === "Price: High to Low") {
      result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }

    if (sort === "Rating") {
      result.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    }

    if (sort === "Newest") {
      result.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
    }

    return result;
  }, [products, search, category, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE),
  );

  const safePage = Math.min(currentPage, totalPages);

  const visibleProducts = filteredProducts.slice(
    (safePage - 1) * PRODUCTS_PER_PAGE,
    safePage * PRODUCTS_PER_PAGE,
  );

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleCategory = (value) => {
    setCategory(value);
    setCurrentPage(1);
  };

  const getCategoryName = (product) => {
    if (typeof product.category === "object") {
      return (
        product.category?.name || product.category?.categoryName || "General"
      );
    }

    return product.category || "General";
  };

  const getBusinessName = (product) => {
    if (typeof product.business === "object") {
      return (
        product.business?.businessName ||
        product.business?.name ||
        product.business?.businessName ||
        "BizConnect Business"
      );
    }

    return "BizConnect Business";
  };

  const getImage = (product) => {
    if (Array.isArray(product.images) && product.images.length > 0) {
      return product.images[0];
    }

    return "";
  };

  const getDiscount = (product) => {
    if (Number(product.discount) > 0) {
      return Math.round(Number(product.discount));
    }

    const price = Number(product.price || 0);
    const originalPrice = Number(product.originalPrice || 0);

    if (originalPrice > price && originalPrice > 0) {
      return Math.round(((originalPrice - price) / originalPrice) * 100);
    }

    return 0;
  };

  const addToCart = (product) => {
    try {
      const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");

      const existingIndex = existingCart.findIndex(
        (item) => String(item._id) === String(product._id),
      );

      if (existingIndex >= 0) {
        existingCart[existingIndex].quantity =
          Number(existingCart[existingIndex].quantity || 1) + 1;
      } else {
        existingCart.push({
          ...product,
          quantity: 1,
        });
      }

      localStorage.setItem("cart", JSON.stringify(existingCart));

      window.dispatchEvent(new Event("cart:updated"));

      alert("Product added to cart.");
    } catch (err) {
      console.error("Cart Error:", err);
    }
  };

  return (
    <main className="user-products-page">
      <section className="products-hero">
        <div>
          <span className="products-eyebrow">BIZCONNECT MARKETPLACE</span>

          <h1>Discover Products Near You</h1>

          <p>Explore products from trusted local businesses across India.</p>
        </div>
      </section>

      <section className="products-container">
        <div className="products-heading">
          <div>
            <h2>All Products</h2>

            <p>
              {loading
                ? "Finding products..."
                : `${filteredProducts.length} products available`}
            </p>
          </div>

          <div className="products-sort">
            <FiSliders />

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option>Featured</option>
              <option>Newest</option>
              <option>Rating</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
            </select>

            <FiChevronDown />
          </div>
        </div>

        <div className="products-toolbar">
          <div className="products-search">
            <FiSearch />

            <input
              type="text"
              placeholder="Search products, brands or SKU..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          <div className="products-category">
            <select
              value={category}
              onChange={(e) => handleCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <FiChevronDown />
          </div>
        </div>

        {loading && (
          <div className="products-state">
            <div className="products-loader"></div>
            <p>Loading products...</p>
          </div>
        )}

        {!loading && error && (
          <div className="products-state products-error">
            <h3>Unable to load products</h3>
            <p>{error}</p>

            <button type="button" onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && visibleProducts.length === 0 && (
          <div className="products-state">
            <h3>No products found</h3>
            <p>Try changing your search or category.</p>
          </div>
        )}

        {!loading && !error && visibleProducts.length > 0 && (
          <>
            <div className="products-grid">
              {visibleProducts.map((product) => {
                const discount = getDiscount(product);

                return (
                  <article className="product-card" key={product._id}>
                    <div className="product-image-wrapper">
                      {discount > 0 && (
                        <span className="product-discount">
                          {discount}% OFF
                        </span>
                      )}

                      {product.featured && (
                        <span className="product-featured">Featured</span>
                      )}

                      <button
                        type="button"
                        className="product-wishlist"
                        aria-label="Add to wishlist"
                      >
                        <FiHeart />
                      </button>

                      {getImage(product) ? (
                        <img
                          src={getImage(product)}
                          alt={product.productName || "Product"}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="product-image-placeholder">
                          No Image
                        </div>
                      )}
                    </div>

                    <div className="product-content">
                      <span className="product-category">
                        {getCategoryName(product)}
                      </span>

                      <h3>{product.productName}</h3>

                      {product.brand && (
                        <p className="product-brand">{product.brand}</p>
                      )}

                      <p className="product-business">
                        {getBusinessName(product)}
                      </p>

                      <div className="product-rating">
                        <FiStar />

                        <strong>
                          {Number(product.rating || 0).toFixed(1)}
                        </strong>

                        <span>({Number(product.reviews || 0)} reviews)</span>
                      </div>

                      <div className="product-price-row">
                        <div>
                          <strong className="product-price">
                            ₹
                            {Number(product.price || 0).toLocaleString("en-IN")}
                          </strong>

                          {Number(product.originalPrice || 0) >
                            Number(product.price || 0) && (
                            <del>
                              ₹
                              {Number(product.originalPrice).toLocaleString(
                                "en-IN",
                              )}
                            </del>
                          )}
                        </div>

                        <span
                          className={`product-stock ${
                            product.availability === "Out of Stock"
                              ? "out"
                              : product.availability === "Limited Stock"
                                ? "limited"
                                : ""
                          }`}
                        >
                          {product.availability || "In Stock"}
                        </span>
                      </div>

                      <div className="product-actions">
                        <button
                          type="button"
                          className="view-product-btn"
                          onClick={() =>
                            (window.location.href = `/user/products/${product._id}`)
                          }
                        >
                          <FiEye />
                          View
                        </button>

                        <button
                          type="button"
                          className="add-cart-btn"
                          disabled={
                            product.availability === "Out of Stock" ||
                            Number(product.stock || 0) <= 0
                          }
                          onClick={() => addToCart(product)}
                        >
                          <FiShoppingCart />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="products-pagination">
              <span>
                Showing{" "}
                {filteredProducts.length === 0
                  ? 0
                  : (safePage - 1) * PRODUCTS_PER_PAGE + 1}{" "}
                -{" "}
                {Math.min(
                  safePage * PRODUCTS_PER_PAGE,
                  filteredProducts.length,
                )}{" "}
                of {filteredProducts.length} products
              </span>

              <div className="pagination-buttons">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                >
                  <FiChevronLeft />
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .slice(0, 5)
                  .map((page) => (
                    <button
                      type="button"
                      key={page}
                      className={safePage === page ? "active" : ""}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                >
                  <FiChevronRight />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
