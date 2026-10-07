"use client";

import "./Hero.css";

import Image from "next/image";
import { FiCalendar } from "react-icons/fi";

export default function Hero() {
  return (
    <section className="refund-hero">
      <div className="refund-left">
        <h1>Refund Policy</h1>

        <div className="refund-date">
          <FiCalendar />
          <span>Last Updated: 24 May 2025</span>
        </div>

        <p>
          At BizConnect India, we strive to provide the best experience for our
          users and customers. Please read our Refund Policy carefully to
          understand how refunds are handled.
        </p>
      </div>

      <div className="refund-right">
        <Image
          src="/images/refund/refund-hero.jpg"
          alt="Refund"
          width={420}
          height={320}
          priority
        />
      </div>
    </section>
  );
}
