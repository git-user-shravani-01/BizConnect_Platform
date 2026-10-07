import "./Testimonial.css";

import Image from "next/image";

import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

import { FaStar } from "react-icons/fa";

export default function Testimonial() {
  return (
    <section className="testimonial-section">
      <button className="arrow-btn">
        <FiArrowLeft />
      </button>

      <div className="testimonial-content">
        <span className="testimonial-tag">WHAT PEOPLE SAY</span>

        <h3>
          BizConnect India has made it so easy to find and connect with the
          right businesses. Highly recommended!
        </h3>
      </div>

      <div className="testimonial-user">
        <Image src="/images/about/testimonial-user.jpg" alt="User" width={70} height={70} />

        <div>
          <h4>Radha Patil</h4>

          <p>Pune, Maharashtra</p>

          <div className="stars">
            <FaStar />
            <FaStar />
            <FaStar />
            <FaStar />
            <FaStar />
          </div>
        </div>
      </div>

      <button className="arrow-btn">
        <FiArrowRight />
      </button>
    </section>
  );
}
