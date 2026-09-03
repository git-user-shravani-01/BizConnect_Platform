"use client";

// ==========================================
// Imports
// ==========================================

import Image from "next/image";
import Link from "next/link";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTwitter,
  FaMapMarkerAlt,
} from "react-icons/fa";

import "./Footer.css";

// ==========================================
// Constants
// ==========================================

const FOOTER_SECTIONS = [
  {
    title: "Discover",
    links: [
      { label: "Businesses", href: "/businesses" },
      { label: "Services", href: "/services" },
      { label: "Products", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "Cities", href: "/cities" },
    ],
  },

  {
    title: "For Businesses",
    links: [
      { label: "Register Business", href: "/register-business" },
      { label: "Pricing", href: "/pricing" },
      { label: "Advertise", href: "/advertise" },
      { label: "Verification", href: "/verification" },
      { label: "Dashboard", href: "/dashboard" },
    ],
  },

  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Blog", href: "/blog" },
      { label: "Press", href: "/press" },
      { label: "Contact", href: "/contact" },
    ],
  },

  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/help-center" },
      { label: "FAQs", href: "/faqs" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms & Conditions", href: "/terms-and-conditions" },
    ],
  },
];

const SOCIAL_LINKS = [
  {
    id: 1,
    icon: FaFacebookF,
    href: "#",
  },
  {
    id: 2,
    icon: FaInstagram,
    href: "#",
  },
  {
    id: 3,
    icon: FaTwitter,
    href: "#",
  },
  {
    id: 4,
    icon: FaLinkedinIn,
    href: "#",
  },
];

// ==========================================
// Footer Component
// ==========================================

export default function Footer() {
  return (
    <footer className="footer">
      {/* ==========================================
          Footer Grid - Start
      ========================================== */}

      <div className="footer-grid">
        {/* ==========================================
            Logo Section
        ========================================== */}

        <div className="footer-logo">
          <h2>
            <FaMapMarkerAlt />
            <span>BizConnect</span>
          </h2>

          <p>
            India's trusted platform to discover businesses, services and
            products in your locality.
          </p>

          <div className="socials">
            {SOCIAL_LINKS.map((social) => {
              const Icon = social.icon;

              return (
                <Link key={social.id} href={social.href}>
                  <Icon />
                </Link>
              );
            })}
          </div>
        </div>

        {/* ==========================================
            Footer Links
        ========================================== */}

        {FOOTER_SECTIONS.map((section) => (
          <div key={section.title}>
            <h3>{section.title}</h3>

            {section.links.map((link) => (
              <Link key={link.label} href={link.href}>
                {link.label}
              </Link>
            ))}
          </div>
        ))}

        {/* ==========================================
            Download Section
        ========================================== */}

        <div className="download-section">
          <h3>Download Our App</h3>

          <Image
            src="/images/google-play.png"
            alt="Google Play"
            width={140}
            height={45}
            className="store-btn"
          />

          <Image
            src="/images/app-store.jpg"
            alt="App Store"
            width={140}
            height={45}
            className="store-btn"
          />

          <Image
            src="/images/qr.png"
            alt="QR Code"
            width={120}
            height={120}
            className="qr-code"
          />
        </div>
      </div>

      {/* ==========================================
          Footer Bottom
      ========================================== */}

      <hr />

      <p className="copyright">© 2026 BizConnect India. All Rights Reserved.</p>
    </footer>
  );
}
