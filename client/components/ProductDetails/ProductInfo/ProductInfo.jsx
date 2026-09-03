"use client";

import "./ProductInfo.css";

import { FiStar, FiTruck, FiShield, FiRefreshCw } from "react-icons/fi";

import { MdVerified } from "react-icons/md";

export default function ProductInfo({ product }) {
  if (!product) return null;

  const discount =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100,
        )
      : 0;

  return (
    <div className="product-info">
      <span className="product-category">{product.category?.name}</span>

      <h1>
        {product.productName}

        <MdVerified className="verified-icon" />
      </h1>

      <div className="rating-row">
        <span className="rating">
          <FiStar />
          {product.rating}
        </span>

        <span>{product.reviews} Reviews</span>
      </div>

      <div className="price-row">
        <h2>₹{product.price}</h2>

        {product.originalPrice > 0 && (
          <>
            <span className="old-price">₹{product.originalPrice}</span>

            <span className="discount">{discount}% OFF</span>
          </>
        )}
      </div>

      <p className="description">{product.description}</p>

      <div className="highlights">
        {product.highlights?.map((item, index) => (
          <div key={index}>✓ {item}</div>
        ))}
      </div>

      <div className="delivery-box">
        <div>
          <FiTruck />
          <span>Free Delivery</span>
        </div>

        <div>
          <FiShield />
          <span>Secure Payment</span>
        </div>

        <div>
          <FiRefreshCw />
          <span>Easy Returns</span>
        </div>
      </div>
    </div>
  );
}
