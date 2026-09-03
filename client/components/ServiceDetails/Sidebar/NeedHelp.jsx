"use client";

import "./NeedHelp.css";

import { FiPhone, FiMail, FiClock, FiArrowRight } from "react-icons/fi";

export default function NeedHelp() {
  return (
    <div className="need-help">
      <h3>Need Help?</h3>

      <p>
        Our support team is available to help you choose the right service and
        connect you with verified businesses.
      </p>

      <div className="help-item">
        <FiPhone />

        <div>
          <span>Call Us</span>
          <strong>+91 98765 43210</strong>
        </div>
      </div>

      <div className="help-item">
        <FiMail />

        <div>
          <span>Email</span>
          <strong>support@bizconnect.com</strong>
        </div>
      </div>

      <div className="help-item">
        <FiClock />

        <div>
          <span>Working Hours</span>
          <strong>Mon - Sat (9 AM - 7 PM)</strong>
        </div>
      </div>

      <button className="help-btn">
        Contact Support
        <FiArrowRight />
      </button>
    </div>
  );
}
