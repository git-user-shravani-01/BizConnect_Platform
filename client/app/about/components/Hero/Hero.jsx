import "./Hero.css";
import Image from "next/image";

import {
  FiCheckCircle,
  FiMapPin,
  FiShoppingBag,
  FiBriefcase,
} from "react-icons/fi";

export default function Hero() {
  return (
    <section className="about-hero">
      <div className="container hero-wrapper">
        <div className="hero-left">
          <span className="section-tag">ABOUT US</span>

          <h1>
            Connecting India.
            <br />
            Empowering Businesses.
            <br />
            <span>Enriching Lives.</span>
          </h1>

          <p>
            BizConnect India is India's growing platform to discover trusted
            businesses, professional services and quality products in your
            locality.
          </p>

          <div className="hero-features">
            <div className="feature">
              <FiCheckCircle />

              <div>
                <h4>Trusted</h4>

                <p>Verified businesses you can rely on.</p>
              </div>
            </div>

            <div className="feature">
              <FiBriefcase />

              <div>
                <h4>Smart</h4>

                <p>Find, compare & connect easily.</p>
              </div>
            </div>

            <div className="feature">
              <FiMapPin />

              <div>
                <h4>Growing</h4>

                <p>Built for India, scaled for all.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-right">
          <Image
            src="/images/about/hero.jpg"
            alt="BizConnect"
            width={600}
            height={600}
            priority
          />
        </div>
      </div>
    </section>
  );
}
