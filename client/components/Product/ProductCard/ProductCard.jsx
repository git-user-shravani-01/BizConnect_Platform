"use client";

import Image from "next/image";
import Link from "next/link";

export default function ProductCard({ product }) {
  const productImage =
    product?.image || product?.imageUrl || product?.images?.[0] || null;

  const productName = product?.name || product?.title || "Product";

  const price = product?.price ?? 0;

  const stock =
    product?.stock ?? product?.quantity ?? product?.availableStock ?? 0;

  return (
    <Link
      href={`/products/${product?.slug || product?._id || product?.id || ""}`}
      className="trending-product-card"
    >
      <div className="trending-product-inner">
        {/* PRODUCT IMAGE */}
        <div className="trending-product-image">
          {productImage ? (
            <Image
              src={productImage}
              alt={productName}
              fill
              sizes="(max-width: 768px) 50vw, 220px"
              className="trending-product-img"
            />
          ) : (
            <div className="product-image-placeholder">No Image</div>
          )}
        </div>

        {/* PRODUCT DETAILS */}
        <div className="trending-product-content">
          <h3>{productName}</h3>

          <strong>₹{Number(price).toLocaleString("en-IN")}</strong>

          <p>{stock} in stock</p>
        </div>
      </div>
    </Link>
  );
}
