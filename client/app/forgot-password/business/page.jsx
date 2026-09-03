import "./page.css";

import ForgotPasswordCard from "./components/ForgotPasswordCard/ForgotPasswordCard";
import HowItWorks from "./components/HowItWorks/HowItWorks";

export default function BusinessForgotPasswordPage() {
  return (
    <main className="forgot-page">
      <div className="forgot-container">
        <ForgotPasswordCard />
        <HowItWorks />
      </div>
    </main>
  );
}
