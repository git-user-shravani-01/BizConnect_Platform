"use client";

import "./Hero.css";

import Image from "next/image";

import { FiSearch } from "react-icons/fi";

export default function Hero() {
  return (
    <section className="faq-hero">
      <div className="hero-content">
        <h1>Frequently Asked Questions</h1>

        <p>
          Find answers to common questions about BizConnect India.
          <br />
          If you can't find what you're looking for, feel free to contact us.
        </p>

        <div className="faq-search">
          <input type="text" placeholder="Search for questions..." />
          <FiSearch />
        </div>
      </div>

      <div className="faq-right">
        <Image
          src="/images/faqs/faq-banner.jpg"
          alt="FAQ"
          width={500}
          height={350}
          priority
        />
      </div>
    </section>
  );
}
