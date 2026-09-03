import "./HeroCard.css";
import Image from "next/image";

export default function HeroCard() {
  return (
    <section className="hero-card">
      <div className="account-chip">USER ACCOUNT</div>

      <h2>Forgot Password?</h2>

      <p>
        Don't worry! It happens. Enter your registered email or phone number and
        we'll help you reset your password.
      </p>

      <Image
        src="/images/auth/forgot-password-user.png"
        alt="Forgot Password"
        width={420}
        height={320}
        priority
      />
    </section>
  );
}
