"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  FiArrowLeft,
  FiShoppingCart,
  FiHeart,
  FiStar,
  FiPackage,
  FiTruck,
  FiShield,
} from "react-icons/fi";

import "./ProductDetail.css";
import { apiUrl } from "@/services/apiConfig";

const API_URL = apiUrl("/products");

export default function UserProductDetailPage() {
  const params = useParams();
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.id) return;

    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/${params.id}`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Product not found.");
        }

        const result = await response.json();

        if (!result?.success || !result?.data) {
          throw new Error(result?.message || "Product not found.");
        }

        setProduct(result.data);
      } catch (err) {
        console.error("Product Detail Error:", err);
        setError(err.message || "Unable to load product.");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [params?.id]);

  const addToCart = () => {
    if (!product) return;

    try {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");

      const existingIndex = cart.findIndex(
        (item) => String(item._id) === String(product._id),
      );

      if (existingIndex >= 0) {
        cart[existingIndex].quantity =
          Number(cart[existingIndex].quantity || 1) + 1;
      } else {
        cart.push({
          ...product,
          quantity: 1,
        });
      }

      localStorage.setItem("cart", JSON.stringify(cart));

      window.dispatchEvent(new Event("cart:updated"));

      alert("Product added to cart.");
    } catch (err) {
      console.error("Cart Error:", err);
    }
  };

  if (loading) {
    return (
      <main className="product-detail-page">
        <div className="product-detail-state">
          <div className="product-detail-loader" />
          <h3>Loading product...</h3>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="product-detail-page">
        <div className="product-detail-state">
          <h2>Product Not Found</h2>
          <p>{error || "This product does not exist."}</p>

          <button type="button" onClick={() => router.push("/user/products")}>
            Back to Products
          </button>
        </div>
      </main>
    );
  }

  const category =
    typeof product.category === "object"
      ? product.category?.name || product.category?.categoryName || "General"
      : product.category || "General";

  const business =
    typeof product.business === "object"
      ? product.business?.businessName ||
        product.business?.name ||
        "BizConnect Business"
      : "BizConnect Business";

  const image =
    Array.isArray(product.images) && product.images.length
      ? product.images[0]
      : "/images/product-placeholder.png";

  const discount =
    Number(product.discount) > 0
      ? Math.round(Number(product.discount))
      : product.originalPrice > product.price
        ? Math.round(
            ((product.originalPrice - product.price) / product.originalPrice) *
              100,
          )
        : 0;

  return (
    <main className="product-detail-page">
      <div className="product-detail-container">
        <button
          type="button"
          className="product-back-button"
          onClick={() => router.push("/user/products")}
        >
          <FiArrowLeft />
          Back to Products
        </button>

        <div className="product-detail-card">
          {/* IMAGE */}

          <div className="product-detail-image-section">
            {discount > 0 && (
              <span className="detail-discount">{discount}% OFF</span>
            )}

            <button type="button" className="detail-wishlist">
              <FiHeart />
            </button>

            <img src={image} alt={product.productName} />
          </div>

          {/* INFORMATION */}

          <div className="product-detail-info">
            <span className="detail-category">{category}</span>

            <h1>{product.productName}</h1>

            {product.brand && (
              <p className="detail-brand">
                Brand: <strong>{product.brand}</strong>
              </p>
            )}

            <p className="detail-business">
              Sold by <strong>{business}</strong>
            </p>

            <div className="detail-rating">
              <span className="rating-box">
                <FiStar />
                {Number(product.rating || 0).toFixed(1)}
              </span>

              <span>{product.reviews || 0} reviews</span>
            </div>

            <div className="detail-price">
              <strong>
                ₹{Number(product.price || 0).toLocaleString("en-IN")}
              </strong>

              {Number(product.originalPrice || 0) >
                Number(product.price || 0) && (
                <del>
                  ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                </del>
              )}
            </div>

            {product.description && (
              <div className="detail-description">
                <h3>Description</h3>
                <p>{product.description}</p>
              </div>
            )}

            <div className="detail-features">
              <div>
                <FiPackage />
                <span>{product.availability || "In Stock"}</span>
              </div>

              <div>
                <FiTruck />
                <span>Delivery: {product.deliveryTime || "2-4 Days"}</span>
              </div>

              <div>
                <FiShield />
                <span>{product.warranty || "No Warranty"}</span>
              </div>
            </div>

            <div className="detail-actions">
              <button
                type="button"
                className="detail-cart-button"
                disabled={
                  product.availability === "Out of Stock" ||
                  Number(product.stock || 0) <= 0
                }
                onClick={addToCart}
              >
                <FiShoppingCart />
                Add to Cart
              </button>
            </div>
          </div>
        </div>

        {Array.isArray(product.highlights) && product.highlights.length > 0 && (
          <section className="detail-extra-card">
            <h2>Highlights</h2>

            <ul>
              {product.highlights.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {product.specifications &&
          Object.keys(product.specifications).length > 0 && (
            <section className="detail-extra-card">
              <h2>Specifications</h2>

              <div className="specification-grid">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key}>
                    <span>{key}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </section>
          )}
      </div>
    </main>
  );
}
