"use client";

import "./ProductDescription.css";

export default function ProductDescription({ product }) {
  if (!product) return null;

  return (
    <section className="product-description">
      <div className="section-header">
        <h2>Product Description</h2>
      </div>

      <p className="description-text">
        {product.description || "No description available."}
      </p>

      {product.highlights?.length > 0 && (
        <div className="description-highlights">
          <h3>Key Highlights</h3>

          <ul>
            {product.highlights.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {product.brand && (
        <div className="brand-box">
          <span>Brand</span>
          <strong>{product.brand}</strong>
        </div>
      )}
    </section>
  );
}
