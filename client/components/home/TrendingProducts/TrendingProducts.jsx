"use client";

import Link from "next/link";
import ProductCard from "./ProductCard";
import "./TrendingProducts.css";

export default function TrendingProducts({ data = [], loading = false }) {
  const products = Array.isArray(data) ? data : [];

  if (loading || products.length === 0) {
    return null;
  }

  return (
    <section id="trending-products" className="trending-products">
      <div className="trending-products-header">
        <div>
          <span className="trending-products-tag">Popular Right Now</span>

          <h2>Trending Products</h2>
        </div>

        <Link href="/products" className="view-all-products">
          View All Products →
        </Link>
      </div>

      <div className="trending-products-grid">
        {products.slice(0, 6).map((product, index) => (
          <ProductCard
            key={
              product?._id || product?.id || product?.slug || `product-${index}`
            }
            product={product}
          />
        ))}
      </div>
    </section>
  );
}
