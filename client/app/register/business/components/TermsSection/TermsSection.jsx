"use client";

import "./TermsSection.css";

import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function TermsSection({ termsAccepted, setTermsAccepted }) {
  return (
    <section className="terms-section">
      <label className="agree">
        <input
          type="checkbox"
          checked={termsAccepted}
          onChange={(e) => setTermsAccepted(e.target.checked)}
          required
        />

        <span>
          I agree to the <Link href="/terms">Terms of Service</Link> and{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>
        </span>
      </label>

      <button type="submit" className="register-btn" disabled={!termsAccepted}>
        Register Business
        <FiArrowRight />
      </button>
    </section>
  );
}
