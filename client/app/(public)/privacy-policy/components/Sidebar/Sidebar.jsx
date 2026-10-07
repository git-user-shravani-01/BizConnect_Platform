"use client";

import "./Sidebar.css";

import { FiShield, FiLock, FiUserCheck, FiArrowRight } from "react-icons/fi";

const sections = [
  "1. Introduction",
  "2. Information We Collect",
  "3. How We Use Your Information",
  "4. How We Share Information",
  "5. Cookies & Tracking Technologies",
  "6. Data Security",
  "7. Your Rights",
  "8. Third-Party Links",
  "9. Children's Privacy",
  "10. Changes to This Privacy Policy",
  "11. Contact Us",
];

export default function Sidebar() {
  return (
    <aside className="privacy-sidebar">
      {/* On This Page */}

      <div className="sidebar-card">
        <h3>On This Page</h3>

        <ul className="sidebar-links">
          {sections.map((item, index) => (
            <li key={index}>
              <a href={`#section-${index + 1}`}>{item}</a>
            </li>
          ))}
        </ul>
      </div>

      {/* Privacy */}

      <div className="sidebar-card info-card">
        <div className="info-icon">
          <FiShield />
        </div>

        <h4>Your Privacy Matters</h4>

        <p>
          We are committed to protecting your personal information using
          transparent and secure practices.
        </p>
      </div>

      {/* Secure */}

      <div className="sidebar-card info-card">
        <div className="info-icon">
          <FiLock />
        </div>

        <h4>Secure & Trusted</h4>

        <p>
          Your information is stored securely using modern encryption and
          security standards.
        </p>
      </div>

      {/* Control */}

      <div className="sidebar-card info-card">
        <div className="info-icon">
          <FiUserCheck />
        </div>

        <h4>You're In Control</h4>

        <p>
          You can update, manage or delete your personal information whenever
          you choose.
        </p>
      </div>

      {/* Contact */}

      <div className="sidebar-card support-card">
        <h4>Need Help?</h4>

        <p>Have questions about this Privacy Policy?</p>

        <button>
          Contact Support
          <FiArrowRight />
        </button>
      </div>
    </aside>
  );
}
