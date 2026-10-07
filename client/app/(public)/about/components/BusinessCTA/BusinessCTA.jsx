import "./BusinessCTA.css";
import Image from "next/image";
import { FiArrowRight } from "react-icons/fi";

export default function BusinessCTA() {
  return (
    <section className="business-cta">
      <div className="cta-left">
        <Image
          src="/images/about/business-owner.jpg"
          alt="Business Owner"
          width={220}
          height={170}
        />

        <div>
          <h2>Are you a Business Owner?</h2>

          <p>
            Join BizConnect India and grow your business with thousands of
            potential customers.
          </p>
        </div>
      </div>

      <button className="cta-btn">
        Register Your Business
        <FiArrowRight />
      </button>
    </section>
  );
}
