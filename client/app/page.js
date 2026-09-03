import Hero from "@/components/home/Hero/Hero";
import SearchSection from "@/components/home/SearchSection/SearchSection";
import Stats from "@/components/home/Stats/Stats";
import PopularCategories from "@/components/home/PopularCategories/PopularCategories";
import FeaturedBusinesses from "@/components/home/FeaturedBusinesses/FeaturedBusinesses";
import RecentlyUpdated from "@/components/home/RecentlyUpdated/RecentlyUpdated";
import PopularServices from "@/components/home/PopularServices/PopularServices";
import TrendingProducts from "@/components/home/TrendingProducts/TrendingProducts";
import PopularCities from "@/components/home/PopularCities/PopularCities";
import BusinessBanner from "@/components/home/BusinessBanner/BusinessBanner";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <SearchSection />
      <Stats />
      <PopularCategories />
      <FeaturedBusinesses />
      <RecentlyUpdated />
      <PopularServices />
      <TrendingProducts />
      <PopularCities />
      <BusinessBanner />
    </main>
  );
}
