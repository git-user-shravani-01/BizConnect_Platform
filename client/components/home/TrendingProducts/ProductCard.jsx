"use client";

import "./ProductCard.css";
import Image from "next/image";

import { FaStar, FaShoppingCart } from "react-icons/fa";

export default function ProductCard({ product }) {
  return (
    <div className="product-card">
      <div className="product-image">
        <Image
          src={product.image}
          alt={product.name}
          width={400}
          height={250}
        />
      </div>

      <div className="product-info">
        <span className="product-category">{product.category}</span>

        <h3>{product.name}</h3>

        <div className="product-rating">
          <FaStar />
          <span>{product.rating}</span>
        </div>

        <div className="product-footer">
          <h4>₹{product.price}</h4>

          <button className="cart-btn">
            <FaShoppingCart />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
