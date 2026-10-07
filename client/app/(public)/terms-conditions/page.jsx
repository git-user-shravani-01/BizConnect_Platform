import "./terms-conditions.css";

import { SearchProvider } from "@/context/SearchContext";

import SearchToolbar from "@/components/Search/SearchToolbar/SearchToolbar";
import Breadcrumb from "@/components/Search/Breadcrumb/Breadcrumb";

import Hero from "./components/Hero/Hero";
import TermsContent from "./components/TermsContent/TermsContent";

export default function TermsConditionsPage() {
  return (
    <SearchProvider>
      <main className="terms-page">
        <SearchToolbar />

        <Breadcrumb />

        <Hero />

        <TermsContent />
      </main>
    </SearchProvider>
  );
}
