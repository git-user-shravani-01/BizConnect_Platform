import "./refund-policy.css";

import SearchToolbar from "@/components/Search/SearchToolbar/SearchToolbar";
import Breadcrumb from "@/components/Search/Breadcrumb/Breadcrumb";

import Hero from "./components/Hero/Hero";
import PolicyContent from "./components/PolicyContent/PolicyContent";

export default function RefundPolicyPage() {
  return (
    <main className="refund-policy-page">
      <SearchToolbar />
      <Breadcrumb />
      <Hero />
      <PolicyContent />
    </main>
  );
}
