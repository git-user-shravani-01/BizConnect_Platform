"use client";

import "./PolicyContent.css";

import {
  FiShoppingBag,
  FiFileText,
  FiRefreshCw,
  FiMessageCircle,
  FiDollarSign,
  FiAlertTriangle,
  FiMail,
  FiPhone,
  FiMapPin,
} from "react-icons/fi";

const sections = [
  {
    icon: <FiShoppingBag />,
    title: "Eligibility for Refund",
    body: (
      <ul>
        <li>Payment made by mistake or duplicate payment.</li>
        <li>
          Technical issues from our end resulting in failure of the service.
        </li>
        <li>Service not delivered as promised.</li>
        <li>
          Refunds are not applicable for change of mind or non-usage of paid
          services.
        </li>
      </ul>
    ),
  },
  {
    icon: <FiFileText />,
    title: "Non-Refundable Services",
    body: (
      <ul>
        <li>
          Domain registration, SMS/WhatsApp credits and third-party charges.
        </li>
        <li>Partial usage of any service or subscription.</li>
        <li>Expired or cancelled services by the user.</li>
      </ul>
    ),
  },
  {
    icon: <FiRefreshCw />,
    title: "Refund Request Window",
    body: (
      <>
        <p>
          Refund requests must be raised within <strong>7 days</strong> from the
          payment date.
        </p>
        <p>Requests received after this period may not be entertained.</p>
      </>
    ),
  },
  {
    icon: <FiMessageCircle />,
    title: "How to Request a Refund",
    body: (
      <>
        <p>
          Contact our support team with your payment details and reason for
          requesting a refund.
        </p>
        <p>Our team will review your request within 2–3 business days.</p>
      </>
    ),
  },
  {
    icon: <FiDollarSign />,
    title: "Refund Process",
    body: (
      <p>
        Once approved, refunds are credited to the original payment method
        within
        <strong> 5–7 business days</strong>, depending on your payment provider.
      </p>
    ),
  },
  {
    icon: <FiAlertTriangle />,
    title: "Changes to This Policy",
    body: (
      <p>
        BizConnect India reserves the right to modify this Refund Policy at any
        time. Any updates will become effective immediately after being
        published on this page.
      </p>
    ),
  },
];

export default function PolicyContent() {
  return (
    <section className="policy-section">
      <div className="policy-card">
        <p className="policy-intro">
          This Refund Policy applies to all payments made on BizConnect India
          for premium listings, advertisements, featured placements,
          subscriptions and other paid services offered on our platform.
        </p>

        {sections.map((item, index) => (
          <div className="policy-row" key={index}>
            <div className="icon-box">{item.icon}</div>

            <div className="policy-main">
              <div className="policy-heading">
                <span className="number-circle">{index + 1}</span>

                <h3>{item.title}</h3>
              </div>

              <div className="policy-body">{item.body}</div>
            </div>
          </div>
        ))}

        <div className="policy-row help-row">
          <div className="icon-box">
            <FiMail />
          </div>

          <div className="policy-main">
            <div className="policy-heading">
              <span className="number-circle">7</span>
              <h3>Need Help?</h3>
            </div>

            <p className="help-text">
              If you have any questions regarding our Refund Policy, feel free
              to contact us anytime.
            </p>

            <div className="contact-row">
              <div>
                <FiMail />
                <span>support@bizconnectindia.in</span>
              </div>

              <div>
                <FiPhone />
                <span>+91 98765 43210</span>
              </div>

              <div>
                <FiMapPin />
                <span>Pune, Maharashtra, India</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
