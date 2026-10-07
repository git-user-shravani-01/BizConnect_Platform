"use client";

import "./PrivacyContent.css";

import {
  FiUser,
  FiFileText,
  FiShare2,
  FiShield,
  FiClock,
  FiUserCheck,
  FiLink,
  FiEdit3,
  FiMail,
  FiPhone,
  FiMapPin,
} from "react-icons/fi";

const sections = [
  {
    icon: <FiUser />,
    title: "Introduction",
    content: (
      <>
        <p>
          BizConnect India ("We", "Our", or "Us") respects the privacy of every
          user. This Privacy Policy explains how we collect, use and safeguard
          your information.
        </p>
      </>
    ),
  },
  {
    icon: <FiFileText />,
    title: "Information We Collect",
    content: (
      <ul>
        <li>Personal Information (Name, Email, Phone)</li>
        <li>Business Information</li>
        <li>Device & Browser Information</li>
        <li>Usage & Analytics Data</li>
        <li>Cookies & Tracking Information</li>
      </ul>
    ),
  },
  {
    icon: <FiShare2 />,
    title: "How We Use Your Information",
    content: (
      <ul>
        <li>Provide services</li>
        <li>Improve platform experience</li>
        <li>Respond to enquiries</li>
        <li>Send notifications</li>
        <li>Maintain platform security</li>
      </ul>
    ),
  },
  {
    icon: <FiShield />,
    title: "How We Share Information",
    content: (
      <ul>
        <li>Trusted Service Providers</li>
        <li>Legal Requirements</li>
        <li>Business Transfers</li>
      </ul>
    ),
  },
  {
    icon: <FiClock />,
    title: "Cookies & Tracking Technologies",
    content: (
      <p>
        We use cookies to improve user experience and analyse website traffic.
      </p>
    ),
  },
  {
    icon: <FiShield />,
    title: "Data Security",
    content: (
      <p>
        We implement technical and organisational measures to protect your
        information.
      </p>
    ),
  },
  {
    icon: <FiUserCheck />,
    title: "Your Rights",
    content: (
      <ul>
        <li>Access your information</li>
        <li>Correct inaccurate data</li>
        <li>Delete your account</li>
        <li>Withdraw consent</li>
      </ul>
    ),
  },
  {
    icon: <FiLink />,
    title: "Third-Party Links",
    content: (
      <p>
        Our platform may contain links to third-party websites. We are not
        responsible for their privacy practices.
      </p>
    ),
  },
  {
    icon: <FiUser />,
    title: "Children's Privacy",
    content: (
      <p>Our services are not intended for children under 13 years of age.</p>
    ),
  },
  {
    icon: <FiEdit3 />,
    title: "Changes to This Privacy Policy",
    content: (
      <p>
        We may update this policy from time to time. Changes become effective
        immediately after publishing.
      </p>
    ),
  },
];

export default function PrivacyContent() {
  return (
    <section className="privacy-content">
      <div className="privacy-card">
        {sections.map((item, index) => (
          <div className="privacy-row" id={`section-${index + 1}`} key={index}>
            <div className="privacy-icon">{item.icon}</div>

            <div className="privacy-info">
              <h3>
                {index + 1}. {item.title}
              </h3>

              {item.content}
            </div>
          </div>
        ))}

        <div className="privacy-contact" id="section-11">
          <h3>11. Contact Us</h3>

          <p>
            If you have any questions regarding this Privacy Policy, please
            contact us:
          </p>

          <div className="contact-grid">
            <div>
              <FiMail />
              support@bizconnectindia.in
            </div>

            <div>
              <FiPhone />
              +91 98765 43210
            </div>

            <div>
              <FiMapPin />
              BizConnect India, Pune, Maharashtra
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
