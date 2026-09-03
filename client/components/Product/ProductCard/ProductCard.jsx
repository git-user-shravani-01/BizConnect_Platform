"use client";

import "./ProductCard.css";
import Image from "next/image";
import Link from "next/link";

import { FiHeart, FiShoppingCart } from "react-icons/fi";
import { FaStar } from "react-icons/fa";

export default function ProductCard({ product }) {
  return (
    <div className="product-card">
      {product.discount > 0 && (
        <span className="discount-badge">{product.discount}% OFF</span>
      )}

      <button className="wishlist-btn">
        <FiHeart />
      </button>

      <Link href={`/products/${product.slug}`}>
        <div className="product-image">
          <Image
            src={product.images?.[0] || "/images/products/default-product.jpg"}
            alt={product.productName}
            fill
            className="image"
          />
        </div>
      </Link>

      <div className="product-content">
        <h3>{product.productName}</h3>

        <p className="brand">{product.brand}</p>

        <div className="rating">
          <FaStar />

          <span>{product.rating}</span>

          <small>({product.reviews})</small>
        </div>

        <div className="price">
          <span className="new-price">₹{product.price}</span>

          {product.originalPrice > product.price && (
            <span className="old-price">₹{product.originalPrice}</span>
          )}
        </div>

        <button className="cart-btn">
          <FiShoppingCart />
          Add to Cart
        </button>
      </div>
    </div>
  );
}
