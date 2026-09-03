"use client";

import "./HowItWorks.css";
import { FiMail, FiSend, FiLock } from "react-icons/fi";

export default function HowItWorks() {
  return (
    <section className="how-it-works">
      <h3>How it works</h3>

      <div className="steps">
        <div className="step-card">
          <div className="step-left">
            <div className="step-number">1</div>

            <div className="step-icon">
              <FiMail />
            </div>
          </div>

          <p>
            Enter your registered
            <br />
            email or phone number.
          </p>
        </div>

        <div className="connector"></div>

        <div className="step-card">
          <div className="step-left">
            <div className="step-number">2</div>

            <div className="step-icon">
              <FiSend />
            </div>
          </div>

          <p>
            We'll send you a secure link
            <br />
            or OTP to verify.
          </p>
        </div>

        <div className="connector"></div>

        <div className="step-card">
          <div className="step-left">
            <div className="step-number">3</div>

            <div className="step-icon">
              <FiLock />
            </div>
          </div>

          <p>
            Create a new password
            <br />
            and secure your account.
          </p>
        </div>
      </div>

      <div className="security-note">
        <FiLock />
        <span>
          Your security is our priority. We never share your information with
          anyone.
        </span>
      </div>
    </section>
  );
}
