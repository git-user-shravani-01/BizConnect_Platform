"use client";

import "./SimilarProducts.css";
import Image from "next/image";
import Link from "next/link";
import { FiStar } from "react-icons/fi";

export default function SimilarProducts({ products = [] }) {
  if (!products.length) return null;

  return (
    <section className="similar-products">
      <div className="section-title">
        <h2>Similar Products</h2>
      </div>

      <div className="similar-grid">
        {products.map((product) => (
          <Link
            href={`/products/${product.slug}`}
            className="similar-card"
            key={product._id}
          >
            <div className="similar-image">
              <Image
                src="/images/placeholder-product.png"
                alt={product.productName}
                fill
              />
            </div>

            <div className="similar-content">
              <h3>{product.productName}</h3>

              <div className="similar-rating">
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
