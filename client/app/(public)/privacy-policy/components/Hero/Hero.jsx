"use client";

import "./Hero.css";

import Image from "next/image";
import { FiCalendar } from "react-icons/fi";

export default function Hero() {
  return (
    <section className="privacy-hero">
      <div className="privacy-hero-left">
        <h1>Privacy Policy</h1>

        <div className="hero-date">
          <FiCalendar />
          <span>Last Updated: 31 May 2025</span>
        </div>

        <p>
          Your privacy is important to us. This Privacy Policy explains how
          BizConnect India collects, uses, stores and protects your information
          while using our platform.
        </p>
      </div>

      <div className="privacy-hero-right">
        <Image
          src="/images/privacy/privacy-hero.jpg"
          alt="Privacy Policy"
          width={350}
          height={260}
          priority
        />
      </div>
    </section>
  );
}
