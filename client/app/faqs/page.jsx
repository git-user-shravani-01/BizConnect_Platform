import "./faqs.css";

import SearchToolbar from "@/components/Search/SearchToolbar/SearchToolbar";
import Breadcrumb from "@/components/Search/Breadcrumb/Breadcrumb";

import Hero from "./components/Hero/Hero";
import CategoryTabs from "./components/CategoryTabs/CategoryTabs";
import FAQList from "./components/FAQList/FAQList";
import SupportCard from "./components/SupportCard/SupportCard";

export default function FAQsPage() {
  return (
    <main className="faq-page">
      <SearchToolbar />

      <div className="faq-container">
        <Breadcrumb />

        <Hero />

        <CategoryTabs />

        <FAQList />

        <SupportCard />
      </div>
    </main>
  );
}
