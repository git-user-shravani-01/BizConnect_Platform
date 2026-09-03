import "./privacy-policy.css";

import SearchToolbar from "@/components/Search/SearchToolbar/SearchToolbar";
import Breadcrumb from "@/components/Search/Breadcrumb/Breadcrumb";

import Hero from "./components/Hero/Hero";
import PrivacyContent from "./components/PrivacyContent/PrivacyContent";
import Sidebar from "./components/Sidebar/Sidebar";
import BottomFeatures from "./components/BottomFeatures/BottomFeatures";

export default function PrivacyPolicyPage() {
  return (
    <main className="privacy-page">
      <SearchToolbar />

      <Breadcrumb />

      <Hero />

      <div className="privacy-layout">
        <PrivacyContent />

        <Sidebar />
      </div>
      <BottomFeatures />
    </main>
  );
}
