import "./FAQBanner.css";
import Image from "next/image";
import { FiArrowRight } from "react-icons/fi";

export default function FAQBanner() {
  return (
    <section className="faq-banner">
      <div className="container">
        <div className="faq-card">
          {/* LEFT */}

          <div className="faq-left">
            <Image
              src="/images/contact/faq-girl.jpg"
              alt="FAQ"
              width={130}
              height={130}
            />

            <div>
              <h2>Have Questions?</h2>

              <p>Find quick answers to common questions in our FAQ section.</p>
            </div>
          </div>

          {/* RIGHT */}

          <button className="faq-btn">
            Visit FAQs
            <FiArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
