"use client";

import "./SupportCard.css";

import { FiHeadphones, FiArrowRight, FiPhone, FiMail } from "react-icons/fi";

import { FaWhatsapp } from "react-icons/fa";

export default function SupportCard() {
  return (
    <section className="support-section">
      <div className="support-card">
        <div className="support-left">
          <div className="support-icon">
            <FiHeadphones />
          </div>

          <div>
            <h2>Still have questions?</h2>

            <p>Our support team is here to help you.</p>
          </div>
        </div>

        <div className="support-right">
          <button className="support-btn">
            Contact Support
            <FiArrowRight />
          </button>

          <div className="support-links">
            <a href="#">
              <FaWhatsapp />
              WhatsApp
            </a>

            <a href="#">
              <FiPhone />
              Call Us
            </a>

            <a href="#">
              <FiMail />
              Email Us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
