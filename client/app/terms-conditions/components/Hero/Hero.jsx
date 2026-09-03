import "./Hero.css";

import Image from "next/image";
import { FiCalendar } from "react-icons/fi";

export default function Hero() {
  return (
    <section className="terms-hero">
      <div className="terms-hero-left">
        <h1>Terms &amp; Conditions</h1>

        <p>
          Please read these Terms &amp; Conditions carefully before using
          BizConnect India. By accessing or using our platform, you agree to be
          bound by these Terms &amp; Conditions.
        </p>

        <div className="terms-date">
          <FiCalendar />

          <span>Last Updated: 24 May 2025</span>
        </div>
      </div>

      <div className="terms-hero-right">
        <Image
          src="/images/terms/terms-hero.jpg"
          alt="Terms Illustration"
          width={500}
          height={330}
          priority
        />
      </div>
    </section>
  );
}
