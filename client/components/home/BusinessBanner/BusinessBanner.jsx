import "./BusinessBanner.css";
import Image from "next/image";
import Link from "next/link";

import {
  FaSearch,
  FaPhoneAlt,
  FaStore,
  FaBullhorn,
  FaStar,
  FaChartLine,
  FaWhatsapp,
  FaShieldAlt,
} from "react-icons/fa";

const features = [
  { icon: FaSearch, text: "Increase Visibility" },
  { icon: FaPhoneAlt, text: "Generate Leads" },
  { icon: FaStore, text: "Showcase Services" },
  { icon: FaBullhorn, text: "Promote Products" },
  { icon: FaStar, text: "Customer Reviews" },
  { icon: FaChartLine, text: "Analytics Dashboard" },
  { icon: FaWhatsapp, text: "WhatsApp Leads" },
  { icon: FaShieldAlt, text: "Business Verification" },
];

export default function BusinessBanner() {
  return (
    <section className="business-banner">
      <div className="banner-left">
        <Image
          src="/images/business-owner.jpeg"
          alt="Business Owner"
          width={350}
          height={420}
          className="owner-image"
        />

        <div className="visitor-card">
          <p>Business Visitors</p>

          <Image
            src="/images/graph.png"
            alt="Visitors Graph"
            width={120}
            height={50}
          />

          <h3>12,543</h3>
        </div>

        <div className="enquiry-card">
          <p>Enquiries</p>
          <h3>842</h3>

          <div className="avatar-group">
            <Image src="/images/user1.jpeg" width={30} height={30} alt="" />

            <Image src="/images/user2.jpeg" width={30} height={30} alt="" />

            <Image src="/images/user3.jpeg" width={30} height={30} alt="" />
          </div>
        </div>
      </div>

      <div className="banner-right">
        <span className="section-subtitle">Grow Your Business</span>

        <h2>
          Grow Your Business <br />
          with BizConnect
        </h2>

        <p>
          Join thousands of businesses getting discovered by customers every
          day.
        </p>

        <div className="features-grid">
          {features.map((item, index) => {
            const Icon = item.icon;

            return (
              <div key={index} className="feature-item">
                <Icon />
                <span>{item.text}</span>
              </div>
            );
          })}
        </div>

        <div className="banner-buttons">
          {/* BUSINESS REGISTRATION */}
          <Link href="/register/business" className="primary-btn">
            Register Your Business
          </Link>

          {/* KEEPING THIS UNCHANGED */}
          <button className="secondary-btn">View Plans & Pricing</button>
        </div>
      </div>
    </section>
  );
}
