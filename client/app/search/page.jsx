import "./search.css";
import { SearchProvider } from "@/context/SearchContext";
import SearchToolbar from "@/components/Search/SearchToolbar/SearchToolbar";
import SearchResults from "@/components/Search/SearchResults/SearchResults";
import Breadcrumb from "@/components/Search/Breadcrumb/Breadcrumb";
import SearchHero from "@/components/Search/SearchHero/SearchHero";
import FilterSidebar from "@/components/Search/FilterSidebar/FilterSidebar";
import MapPanel from "@/components/Search/MapPanel/MapPanel";
export default function SearchPage() {
  return (
    <SearchProvider>
      <main>
        <SearchToolbar />

        <Breadcrumb />

        <SearchHero />

        <section className="search-layout">
          <FilterSidebar />

          <SearchResults />

          <MapPanel />
        </section>
      </main>
    </SearchProvider>
  );
}
