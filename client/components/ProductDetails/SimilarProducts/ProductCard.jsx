"use client";

import Image from "next/image";
import Link from "next/link";

import { FaStar } from "react-icons/fa";

export default function ProductCard({ product }) {
  return (
    <Link href={`/products/${product.id}`} className="product-card">
      <Image src={product.image} width={250} height={250} alt={product.name} />

      <h3>{product.name}</h3>

      <p>{product.seller}</p>

      <div className="price-row">
        <strong>₹{product.price}</strong>

        <span>₹{product.oldPrice}</span>
      </div>

      <div className="rating-row">
        <FaStar />
        {product.rating}
      </div>
    </Link>
  );
}
