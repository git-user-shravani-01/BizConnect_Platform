"use client";

import "./LoginPage.css";
import Image from "next/image";
import LoginCard from "@/components/Auth/LoginCard/LoginCard";

import {
  FiShield,
  FiSearch,
  FiTag,
  FiMessageCircle,
  FiStar,
  FiLock,
  FiHeart,
  FiHome,
  FiTool,
  FiShoppingBag,
  FiUsers,
  FiMapPin,
  FiHeadphones,
} from "react-icons/fi";

export default function LoginPage() {
  const features = [
    {
      icon: FiShield,
      title: "Verified",
      subtitle: "Businesses",
      description: "Trusted & verified businesses",
    },
    {
      icon: FiSearch,
      title: "Smart Search",
      subtitle: "& Filters",
      description: "Find exactly what you need",
    },
    {
      icon: FiTag,
      title: "Best Offers",
      subtitle: "& Deals",
      description: "Exclusive offers & discounts",
    },
    {
      icon: FiMessageCircle,
      title: "Easy",
      subtitle: "Communication",
      description: "Connect & enquire instantly",
    },
    {
      icon: FiStar,
      title: "Reviews &",
      subtitle: "Ratings",
      description: "Real reviews from real customers",
    },
    {
      icon: FiShield,
      title: "Safe &",
      subtitle: "Secure",
      description: "Your safety is our priority",
    },
  ];

  const stats = [
    {
      icon: FiHome,
      number: "500K+",
      label: "Businesses",
    },
    {
      icon: FiTool,
      number: "100K+",
      label: "Services",
    },
    {
      icon: FiShoppingBag,
      number: "5M+",
      label: "Products",
    },
    {
      icon: FiUsers,
      number: "10M+",
      label: "Happy Users",
    },
  ];

  return (
    <main className="login-page">
      <div className="login-shell">
        {/* =====================================================
            LEFT SECTION
        ===================================================== */}
        <section className="login-left">
          {/* Logo */}
          <div className="brand">
            <div className="brand-icon">
              <FiMapPin />
            </div>

            <div className="brand-text">
              <strong>BizConnect</strong>
              <span>INDIA</span>
            </div>
          </div>

          {/* Hero Content */}
          <div className="hero-content">
            <h1>
              Connect. Discover.
              <br />
              <span>Grow</span> Together.
            </h1>

            <p>
              BizConnect India is your trusted platform to
              <br className="desktop-break" />
              discover businesses, services and products
              <br className="desktop-break" />
              across India.
            </p>
          </div>

          {/* Illustration */}
          <div className="hero-illustration">
            <Image
              src="/images/auth/login-illustration.jpg"
              alt="BizConnect India businesses"
              fill
              priority
              sizes="(max-width: 900px) 90vw, 520px"
            />
          </div>

          {/* Features */}
          <div className="features-card">
            <div className="features-grid">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <div className="feature-item" key={index}>
                    <div className="feature-icon">
                      <Icon size={27} strokeWidth={1.8} />
                    </div>

                    <h3>
                      {feature.title}
                      <br />
                      {feature.subtitle}
                    </h3>

                    <p>{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stats */}
          <div className="stats-card">
            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <div className="stat-item" key={index}>
                  <Icon size={27} strokeWidth={1.8} />

                  <div>
                    <strong>{stat.number}</strong>
                    <span>{stat.label}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Made in India */}
          <div className="india-card">
            <div className="india-icon">
              <span>🇮🇳</span>
            </div>

            <div className="india-content">
              <strong>Made in India, for India</strong>

              <p>
                Empowering local businesses and
                <br />
                connecting millions of people.
              </p>
            </div>

            <div className="india-heart">
              <FiHeart size={21} />
            </div>
          </div>
        </section>

        {/* =====================================================
            RIGHT SECTION
        ===================================================== */}
        <section className="login-right">
          <div className="login-card-wrapper">
            <LoginCard />
          </div>

          {/* Terms */}
          <div className="login-terms">
            <FiShield size={17} />

            <span>
              By continuing, you agree to our
              <br />
              <a href="/terms">Terms of Service</a>
              <span className="terms-and">and</span>
              <a href="/privacy-policy">Privacy Policy</a>
            </span>
          </div>
        </section>
      </div>

      {/* =====================================================
          BOTTOM FOOTER
      ===================================================== */}
      <footer className="login-footer">
        <div className="footer-item">
          <div className="footer-icon">
            <FiShield size={22} />
          </div>

          <div>
            <strong>100% Secure Login</strong>
            <span>Your data is safe with us</span>
          </div>
        </div>

        <div className="footer-divider" />

        <div className="footer-item">
          <div className="footer-icon">
            <FiHeadphones size={23} />
          </div>

          <div>
            <strong>24/7 Support</strong>
            <span>We're here to help you</span>
          </div>
        </div>

        <div className="footer-divider" />

        <div className="footer-item">
          <div className="footer-icon">
            <FiLock size={22} />
          </div>

          <div>
            <strong>Privacy First</strong>
            <span>Your privacy is our priority</span>
          </div>
        </div>
      </footer>

      {/* =====================================================
          PAGE STYLES
      ===================================================== */}
      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .login-page {
          min-height: 100vh;
          width: 100%;
          background: #ffffff;
          color: #111827;
          padding: 12px;
          font-family: Arial, Helvetica, sans-serif;
        }

        .login-shell {
          width: 100%;
          max-width: 1450px;
          min-height: calc(100vh - 24px);
          margin: 0 auto;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          background:
            radial-gradient(
              circle at 28% 18%,
              rgba(16, 185, 129, 0.06),
              transparent 24%
            ),
            linear-gradient(135deg, #f7fffb 0%, #ffffff 48%, #ffffff 100%);
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(500px, 0.98fr);
          overflow: hidden;
          position: relative;
        }

        /* LEFT */

        .login-left {
          padding: 36px 42px 32px;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          width: fit-content;
        }

        .brand-icon {
          width: 38px;
          height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #087c50;
        }

        .brand-icon svg {
          width: 40px;
          height: 40px;
          stroke-width: 2.4;
          fill: #087c50;
          color: #087c50;
        }

        .brand-text {
          display: flex;
          flex-direction: column;
          line-height: 1;
        }

        .brand-text strong {
          font-size: 25px;
          font-weight: 800;
          letter-spacing: -0.7px;
          color: #111827;
        }

        .brand-text span {
          margin-top: 4px;
          font-size: 14px;
          font-weight: 800;
          letter-spacing: 2.2px;
          color: #087c50;
        }

        .hero-content {
          margin-top: 48px;
        }

        .hero-content h1 {
          margin: 0;
          font-size: clamp(40px, 3.25vw, 58px);
          line-height: 1.08;
          letter-spacing: -2px;
          font-weight: 800;
          color: #111827;
        }

        .hero-content h1 span {
          color: #087c50;
        }

        .hero-content p {
          margin: 22px 0 0;
          font-size: 16px;
          line-height: 1.7;
          color: #374151;
        }

        .hero-illustration {
          position: relative;
          width: 100%;
          max-width: 580px;
          height: 235px;
          margin: 26px auto 12px;
          overflow: hidden;
        }

        .hero-illustration img {
          object-fit: contain;
          object-position: center bottom;
        }

        .features-card {
          width: 100%;
          max-width: 590px;
          margin: 0 auto;
          padding: 22px 18px;
          border-radius: 15px;
          background: rgba(255, 255, 255, 0.95);
          border: 1px solid #edf0ef;
          box-shadow: 0 8px 28px rgba(15, 23, 42, 0.07);
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          row-gap: 26px;
        }

        .feature-item {
          text-align: center;
          padding: 0 9px;
        }

        .feature-icon {
          width: 55px;
          height: 55px;
          margin: 0 auto 10px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #087c50;
          background: #effaf5;
        }

        .feature-item h3 {
          margin: 0;
          font-size: 14px;
          line-height: 1.35;
          color: #111827;
          font-weight: 700;
        }

        .feature-item p {
          margin: 7px auto 0;
          max-width: 145px;
          font-size: 11px;
          line-height: 1.45;
          color: #6b7280;
        }

        .stats-card {
          width: 100%;
          max-width: 590px;
          margin: 18px auto 0;
          min-height: 108px;
          padding: 16px 10px;
          border-radius: 14px;
          background: #087c50;
          color: white;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          align-items: center;
        }

        .stat-item {
          min-height: 72px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          position: relative;
        }

        .stat-item:not(:last-child)::after {
          content: "";
          position: absolute;
          right: 0;
          top: 8px;
          width: 1px;
          height: 58px;
          background: rgba(255, 255, 255, 0.4);
        }

        .stat-item > svg {
          flex-shrink: 0;
        }

        .stat-item div {
          display: flex;
          flex-direction: column;
        }

        .stat-item strong {
          font-size: 20px;
          line-height: 1.1;
          font-weight: 800;
        }

        .stat-item span {
          margin-top: 5px;
          font-size: 12px;
          opacity: 0.96;
        }

        .india-card {
          width: 100%;
          max-width: 590px;
          min-height: 88px;
          margin: 18px auto 0;
          padding: 13px 18px;
          border: 1px solid #e5eeea;
          border-radius: 13px;
          background: rgba(247, 253, 250, 0.9);
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .india-icon {
          width: 50px;
          height: 50px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #eff9f4;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 27px;
        }

        .india-content {
          flex: 1;
        }

        .india-content strong {
          font-size: 13px;
          color: #1f2937;
        }

        .india-content p {
          margin: 5px 0 0;
          color: #6b7280;
          font-size: 11px;
          line-height: 1.45;
        }

        .india-heart {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #087c50;
          background: #eff9f4;
          flex-shrink: 0;
        }

        /* RIGHT */

        .login-right {
          padding: 52px 42px 30px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
        }

        .login-card-wrapper {
          width: 100%;
          max-width: 575px;
          border-radius: 18px;
          background: #ffffff;
          box-shadow: 0 10px 40px rgba(15, 23, 42, 0.08);
          border: 1px solid #edf0ef;
          padding: 28px 38px 30px;
        }

        /*
          Your LoginCard already contains the complete form.
          These styles make the wrapper look like the Figma card.
        */

        .login-terms {
          margin-top: 25px;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          gap: 8px;
          color: #6b7280;
          text-align: center;
          font-size: 12px;
          line-height: 1.65;
        }

        .login-terms svg {
          color: #087c50;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .login-terms a {
          color: #087c50;
          font-weight: 700;
          text-decoration: none;
        }

        .terms-and {
          margin: 0 8px;
          color: #6b7280;
        }

        /* FOOTER */

        .login-footer {
          width: 100%;
          max-width: 1450px;
          min-height: 78px;
          margin: 0 auto;
          border: 1px solid #e5e7eb;
          border-top: 0;
          border-radius: 0 0 16px 16px;
          background: #ffffff;
          display: grid;
          grid-template-columns: 1fr auto 1fr auto 1fr;
          align-items: center;
          padding: 12px 75px;
        }

        .footer-item {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 13px;
        }

        .footer-icon {
          color: #087c50;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .footer-item div:last-child {
          display: flex;
          flex-direction: column;
        }

        .footer-item strong {
          font-size: 12px;
          color: #374151;
        }

        .footer-item span {
          margin-top: 4px;
          color: #6b7280;
          font-size: 11px;
        }

        .footer-divider {
          width: 1px;
          height: 40px;
          background: #e5e7eb;
        }

        /* =====================================================
           RESPONSIVE
        ===================================================== */

        @media (max-width: 1150px) {
          .login-shell {
            grid-template-columns: 1fr;
          }

          .login-left {
            padding-bottom: 40px;
          }

          .login-right {
            padding-top: 20px;
            padding-bottom: 45px;
          }

          .login-footer {
            padding: 15px 30px;
          }
        }

        @media (max-width: 700px) {
          .login-page {
            padding: 0;
          }

          .login-shell {
            border-radius: 0;
            border-left: 0;
            border-right: 0;
          }

          .login-left {
            padding: 28px 20px;
          }

          .hero-content {
            margin-top: 35px;
          }

          .hero-content h1 {
            font-size: 38px;
            letter-spacing: -1.5px;
          }

          .hero-content p {
            font-size: 14px;
          }

          .desktop-break {
            display: none;
          }

          .hero-illustration {
            height: 190px;
          }

          .features-card {
            padding: 18px 7px;
          }

          .features-grid {
            grid-template-columns: repeat(2, 1fr);
            row-gap: 25px;
          }

          .stats-card {
            grid-template-columns: repeat(2, 1fr);
            row-gap: 10px;
          }

          .stat-item:nth-child(2)::after {
            display: none;
          }

          .stat-item:nth-child(3)::after {
            display: none;
          }

          .login-right {
            padding: 20px 15px 40px;
          }

          .login-card-wrapper {
            padding: 20px;
          }

          .login-footer {
            border-radius: 0;
            grid-template-columns: 1fr;
            gap: 20px;
            padding: 25px 20px;
          }

          .footer-divider {
            width: 80%;
            height: 1px;
            margin: 0 auto;
          }

          .footer-item {
            justify-content: flex-start;
            padding-left: 15%;
          }
        }

        @media (max-width: 430px) {
          .brand-text strong {
            font-size: 22px;
          }

          .hero-content h1 {
            font-size: 33px;
          }

          .features-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .feature-item h3 {
            font-size: 12px;
          }

          .feature-item p {
            font-size: 10px;
          }

          .login-card-wrapper {
            padding: 15px;
          }

          .india-card {
            padding: 12px;
          }

          .india-heart {
            display: none;
          }
        }
      `}</style>
    </main>
  );
}
