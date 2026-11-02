"use client";

import { API_ORIGIN } from "@/services/apiConfig";

const BACKEND_ORIGIN = API_ORIGIN;

function normalizeProductImage(value, generatedName = "") {
  if (!value || typeof value !== "string") {
    if (generatedName) {
      return `${BACKEND_ORIGIN}/uploads/products/${generatedName}.jpg`;
    }

    return "/images/placeholder-product.jpg";
  }

  const image = value.trim();

  // Full URL
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  // Client public images
  if (image.startsWith("/images/")) {
    return image;
  }

  // Backend uploads
  if (image.startsWith("/uploads/")) {
    return `${BACKEND_ORIGIN}${image}`;
  }

  if (image.startsWith("/updates/")) {
    return `${BACKEND_ORIGIN}${image}`;
  }

  // Plain filename
  return `${BACKEND_ORIGIN}/uploads/products/${image.replace(/^\/+/, "")}`;
}

export default function ProductGallery({ product }) {
  const images =
    Array.isArray(product?.images) && product.images.length > 0
      ? product.images.map(normalizeProductImage)
      : product?.image
        ? [normalizeProductImage(product.image)]
        : ["/images/placeholder-product.png"];

  return (
    <div className="product-gallery">
      <div className="product-gallery-main">
        <img
          src={images[0]}
          alt={product?.productName || product?.name || "Product"}
          className="product-gallery-main-image"
          onError={(e) => {
            if (e.currentTarget.src.includes("placeholder-product")) return;

            e.currentTarget.src = "/images/placeholder-product.png";
          }}
        />
      </div>

      {images.length > 1 && (
        <div className="product-gallery-thumbnails">
          {images.map((image, index) => (
            <img
              key={`${image}-${index}`}
              src={image}
              alt={`${product?.productName || "Product"} ${index + 1}`}
              className="product-gallery-thumbnail"
              onError={(e) => {
                e.currentTarget.src = "/images/placeholder-product.png";
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
