"use client";

import Link from "next/link";
import "./ProductCard.css";
import { API_ORIGIN } from "@/services/apiConfig";

const BACKEND_URL = API_ORIGIN;

const PRODUCT_IMAGES = {
  "Chicken Biryani Copy": "/images/products/chicken-biryani-copy.jpg",
  "Chicken Biryani": "/images/products/chicken-biryani.jpg",
  "Car Perfume": "/images/products/car-perfume.jpg",
  "Interior Cleaner": "/images/products/interior-cleaner.jpg",
  "Wheel Brush": "/images/products/wheel-brush.jpg",
  "Glass Cleaner": "/images/products/glass-cleaner.jpg",
};

function getProductImage(product) {
  const rawImage =
    product?.image || (Array.isArray(product?.images) ? product.images[0] : "");

  // No image in database → use name mapping
  if (!rawImage) {
    const productName =
      product?.name || product?.productName || product?.title || "";

    return PRODUCT_IMAGES[productName] || null;
  }

  const image = String(rawImage).trim();

  // Complete URL
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  // Images stored in client/public/images
  if (image.startsWith("/images/")) {
    return image;
  }

  // Server uploads
  if (image.startsWith("/uploads/")) {
    return `${BACKEND_URL}${image}`;
  }

  if (image.startsWith("/updates/")) {
    return `${BACKEND_URL}${image}`;
  }

  // Plain filename → server uploads
  return `${BACKEND_URL}/uploads/products/${image.replace(/^\/+/, "")}`;
}

export default function ProductCard({ product }) {
  const name =
    product?.name || product?.productName || product?.title || "Product";

  const image = getProductImage(product);

  const price = Number(product?.price || 0);
  const stock = Number(product?.stock || 0);

  const slug = product?.slug || product?._id || product?.id || "";

  return (
    <Link href={`/products/${slug}`} className="trending-product-card">
      <article className="trending-product-inner">
        <div className="trending-product-image">
          {image ? (
            <img
              src={image}
              alt={name}
              className="trending-product-img"
              onError={(e) => {
                console.error("Product image failed:", image);
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="product-image-placeholder">No Image</div>
          )}
        </div>

        <div className="trending-product-content">
          <h3>{name}</h3>

          <strong>₹{price.toLocaleString("en-IN")}</strong>

          <p>{stock > 0 ? `${stock} in stock` : "Out of stock"}</p>
        </div>
      </article>
    </Link>
  );
}
