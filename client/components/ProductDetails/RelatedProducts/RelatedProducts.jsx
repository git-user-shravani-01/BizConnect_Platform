"use client";

import "./RelatedProducts.css";
import Image from "next/image";
import Link from "next/link";
import { FiStar } from "react-icons/fi";

export default function RelatedProducts({ products = [] }) {
  if (!products.length) return null;

  return (
    <section className="related-products">
      <div className="section-title">
        <h2>Related Products</h2>
      </div>

      <div className="related-grid">
        {products.map((product) => (
          <Link
            href={`/products/${product.slug}`}
            className="related-card"
            key={product._id}
          >
            <div className="related-image">
              <Image
                src="/images/placeholder-product.png"
                alt={product.productName}
                fill
              />
            </div>

            <div className="related-content">
              <h3>{product.productName}</h3>

              <div className="related-rating">
                <FiStar />

                <span>{product.rating}</span>
              </div>

              <h4>₹{product.price}</h4>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
