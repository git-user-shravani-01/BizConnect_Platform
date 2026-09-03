"use client";

import "./ProductSpecifications.css";

export default function ProductSpecifications({ product }) {
  if (!product) return null;

  const specifications = product.specifications || {};

  return (
    <section className="product-specifications">
      <div className="specification-header">
        <h2>Specifications</h2>
      </div>

      {Object.keys(specifications).length > 0 ? (
        <div className="specification-table">
          {Object.entries(specifications).map(([key, value]) => (
            <div className="specification-row" key={key}>
              <div className="specification-title">{key}</div>

              <div className="specification-value">{value}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-specifications">No specifications available.</div>
      )}
    </section>
  );
}
