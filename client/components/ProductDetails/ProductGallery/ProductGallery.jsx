"use client";

import "./ProductGallery.css";
import Image from "next/image";
import { useState, useEffect } from "react";
import { FiHeart } from "react-icons/fi";

export default function ProductGallery({ product }) {
  const images =
    product?.images?.length > 0
      ? product.images.map(
          (image) => `http://localhost:5000/uploads/products/${image}`,
        )
      : ["/images/placeholder-product.png"];

  const [selectedImage, setSelectedImage] = useState(images[0]);

  useEffect(() => {
    setSelectedImage(images[0]);
  }, [product]);

  return (
    <div className="product-gallery">
      <div className="gallery-thumbnails">
        {images.map((image, index) => (
          <button
            key={index}
            className={`thumb ${selectedImage === image ? "active-thumb" : ""}`}
            onClick={() => setSelectedImage(image)}
          >
            <Image
              src={image}
              alt={product?.productName || "Product"}
              width={70}
              height={70}
            />
          </button>
        ))}
      </div>

      <div className="gallery-main">
        <button className="wishlist-btn">
          <FiHeart />
        </button>

        <div className="image-wrapper">
          <Image
            src={selectedImage}
            alt={product?.productName || "Product"}
            fill
            sizes="(max-width:768px) 100vw, 50vw"
            className="main-product-image"
            priority
          />
        </div>
      </div>
    </div>
  );
}
