"use client";

import "./ProductOffers.css";
import { FiTag } from "react-icons/fi";

export default function ProductOffers({ product }) {
  if (!product) return null;

  const offers = product.offers || [];

  return (
    <section className="product-offers">
      <h2>Available Offers</h2>

      {offers.length > 0 ? (
        <div className="offers-list">
          {offers.map((offer, index) => (
            <div className="offer-card" key={index}>
              <div className="offer-icon">
                <FiTag />
              </div>

              <div className="offer-content">
                <h4>{offer.title}</h4>
                <p>{offer.description}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-offers">No offers available.</div>
      )}
    </section>
  );
}
