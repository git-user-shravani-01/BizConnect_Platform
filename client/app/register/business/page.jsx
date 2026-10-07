import "./page.css";

import RegisterLeft from "./components/RegisterLeft/RegisterLeft";
import RegisterCard from "./components/RegisterCard/RegisterCard";
import StatsBar from "./components/StatsBar/StatsBar";

export default function BusinessRegistrationPage() {
  return (
    <main className="register-page">
      <div className="register-container">
        <RegisterLeft />
        <RegisterCard />
      </div>

      <StatsBar />
    </main>
  );
}
