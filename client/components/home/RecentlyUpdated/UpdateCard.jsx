import "./UpdateCard.css";

import Image from "next/image";

import { FaHeart } from "react-icons/fa";

export default function UpdateCard({ update }) {
  return (
    <article className="update-card">
      <div className="update-image">
        <Image
          src={update.image}
          alt={update.title}
          width={220}
          height={220}
          className="update-img"
        />

        <button className="heart-btn">
          <FaHeart />
        </button>
      </div>

      <div className="update-content">
        <span
          className={`update-badge ${
            update.badge === "Offer"
              ? "offer"
              : update.badge === "New Product"
                ? "product"
                : "service"
          }`}
        >
          {update.badge}
        </span>

        <h3>{update.title}</h3>

        <p>{update.description}</p>

        <small>{update.time}</small>
      </div>
    </article>
  );
}
