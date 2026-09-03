"use client";

import "./TermsSection.css";

import { useState } from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function TermsSection() {
  const [accepted, setAccepted] = useState(false);

  return (
    <section className="terms-section">
      <label className="agree">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
          required
        />

        <span>
          I agree to the <Link href="/terms">Terms of Service</Link> and{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>
        </span>
      </label>

      <button type="submit" className="register-btn" disabled={!accepted}>
        Register Business
        <FiArrowRight />
      </button>
    </section>
  );
}
