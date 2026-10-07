import "./Hero.css";
import Image from "next/image";

import {
  FiHeadphones,
  FiShield,
  FiPhone,
  FiMail,
  FiMapPin,
  FiMessageCircle,
} from "react-icons/fi";

export default function Hero() {
  return (
    <section className="contact-hero">
      <div className="container hero-wrapper">
        {/* LEFT */}

        <div className="hero-left">
          <span className="hero-tag">CONTACT US</span>

          <h1>
            We're Here to Help
            <br />
            You <span>Connect</span> Better.
          </h1>

          <p>
            Have questions, suggestions, or need support? Our team is always
            ready to assist you. Get in touch with us anytime!
          </p>

          <div className="hero-features">
            <div className="feature">
              <div className="icon">
                <FiHeadphones />
              </div>

              <div>
                <h4>Quick Support</h4>
                <p>We reply within 24 hours</p>
              </div>
            </div>

            <div className="feature">
              <div className="icon">
                <FiShield />
              </div>

              <div>
                <h4>Trusted & Secure</h4>
                <p>Your information is safe with us</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT */}

        <div className="hero-right">
          <div className="floating bubble1">
            <FiMessageCircle />
          </div>

          <div className="floating bubble2">
            <FiPhone />
          </div>

          <div className="floating bubble3">
            <FiMail />
          </div>

          <div className="floating bubble4">
            <FiMapPin />
          </div>

          <Image
            src="/images/contact/contact-hero.jpg"
            alt="Support"
            width={620}
            height={600}
            priority
          />
        </div>
      </div>
    </section>
  );
}
