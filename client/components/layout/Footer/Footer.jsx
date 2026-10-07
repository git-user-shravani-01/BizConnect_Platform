"use client";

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

const FOOTER_SECTIONS = [
  {
    title: "Discover",
    links: [
      { label: "Businesses", href: "/search" },
      { label: "Services", href: "/search" },
      { label: "Products", href: "/user/products" },
      { label: "Categories", href: "/categories" },
      { label: "Cities", href: "/search" },
    ],
  },

  {
    title: "For Businesses",
    links: [
      { label: "Register Business", href: "/register/business" },
      { label: "Pricing", href: "/register/business" },
      { label: "Advertise", href: "/register/business" },
      { label: "Verification", href: "/register/business" },
      { label: "Dashboard", href: "/login" },
    ],
  },

  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },

  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/faqs" },
      { label: "FAQs", href: "/faqs" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms & Conditions", href: "/terms-conditions" },
      { label: "Refund Policy", href: "/refund-policy" },
    ],
  },
];

const SOCIAL_LINKS = [
  { id: 1, icon: FaFacebookF },
  { id: 2, icon: FaInstagram },
  { id: 3, icon: FaTwitter },
  { id: 4, icon: FaLinkedinIn },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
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
                <span key={social.id}>
                  <Icon />
                </span>
              );
            })}
          </div>
        </div>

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

        <div className="download-section">
          <h3>Download Our App</h3>

          <Link href="/manifest.webmanifest">
            <Image
              src="/images/google-play.png"
              alt="Google Play"
              width={140}
              height={45}
              className="store-btn"
            />
          </Link>

          <Link href="/manifest.webmanifest">
            <Image
              src="/images/app-store.jpg"
              alt="App Store"
              width={140}
              height={45}
              className="store-btn"
            />
          </Link>

          <Image
            src="/images/qr.png"
            alt="QR Code"
            width={120}
            height={120}
            className="qr-code"
          />
        </div>
      </div>

      <hr />

      <p className="copyright">© 2026 BizConnect India. All Rights Reserved.</p>
    </footer>
  );
}
