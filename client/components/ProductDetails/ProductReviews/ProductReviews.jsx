"use client";

import "./ProductReviews.css";
import { FiStar } from "react-icons/fi";

export default function ProductReviews({ product }) {
  if (!product) return null;

  const reviews = [
    {
      id: 1,
      name: "Rahul Sharma",
      rating: 5,
      comment:
        "Excellent product quality. Delivery was fast and the packaging was perfect.",
      date: "2 days ago",
    },
    {
      id: 2,
      name: "Priya Patel",
      rating: 4,
      comment:
        "Worth the price. Product quality is good and customer support was helpful.",
      date: "1 week ago",
    },
  ];

  return (
    <section className="product-reviews">
      <h2>Customer Reviews</h2>

      <div className="review-summary">
        <div className="overall-rating">
          <h1>{product.rating || 0}</h1>

          <div className="stars">
            {[1, 2, 3, 4, 5].map((item) => (
              <FiStar
                key={item}
                className={
                  item <= Math.round(product.rating) ? "star filled" : "star"
                }
              />
            ))}
          </div>

          <p>{product.reviews || 0} Reviews</p>
        </div>
      </div>

      <div className="review-list">
        {reviews.map((review) => (
          <div className="review-card" key={review.id}>
            <div className="review-header">
              <h4>{review.name}</h4>

              <span>{review.date}</span>
            </div>

            <div className="review-stars">
              {[1, 2, 3, 4, 5].map((item) => (
                <FiStar
                  key={item}
                  className={item <= review.rating ? "star filled" : "star"}
                />
              ))}
            </div>

            <p>{review.comment}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
