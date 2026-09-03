"use client";

import "./SocialLogin.css";

import Image from "next/image";

export default function SocialLogin() {
  return (
    <section className="social-section">
      <div className="register-divider">
        <span>or sign up with</span>
      </div>

      <div className="social-login">
        <button type="button">
          <Image src="/images/google.png" alt="Google" width={20} height={20} />
          Google
        </button>

        <button type="button">
          <Image
            src="/images/facebook.png"
            alt="Facebook"
            width={20}
            height={20}
          />
          Facebook
        </button>

        <button type="button">
          <Image src="/images/apple.jpg" alt="Apple" width={20} height={20} />
          Apple
        </button>
      </div>

      <div className="offer-card">
        <div className="offer-icon">🚀</div>

        <div>
          <h4>Grow your business with BizConnect</h4>

          <p>
            Reach more customers, manage your profile and receive quality
            business enquiries every day.
          </p>
        </div>
      </div>
    </section>
  );
}
