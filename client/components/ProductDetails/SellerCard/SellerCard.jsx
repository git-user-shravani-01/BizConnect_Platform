"use client";

import "./SellerCard.css";

import Image from "next/image";

import { FiMapPin, FiCheckCircle } from "react-icons/fi";

import { MdVerified } from "react-icons/md";

import { FaStar } from "react-icons/fa";

export default function SellerCard() {
  return (
    <div className="seller-card">
      <h3>Sold & Offered by</h3>

      <div className="seller-top">
        <div className="seller-logo">
          <Image
            src="/images/businesses/default-business.jpg"
            alt="Seller"
            width={60}
            height={60}
          />
        </div>

        <div className="seller-info">
          <h4>
            AutoCare Solutions
            <MdVerified className="verified-icon" />
          </h4>

          <p className="seller-rating">
            <FaStar />
            4.7
            <span>(512 Ratings)</span>
          </p>

          <p className="seller-location">
            <FiMapPin />
            Pimpri, Pune
          </p>
        </div>
      </div>

      <div className="seller-features">
        <div>
          <FiCheckCircle />
          GST Invoice Available
        </div>

        <div>
          <FiCheckCircle />7 Days Returns
        </div>

        <div>
          <FiCheckCircle />
          100% Original Products
        </div>

        <div>
          <FiCheckCircle />
          Expert Support
        </div>
      </div>

      <button className="seller-btn">View Seller Profile</button>
    </div>
  );
}
