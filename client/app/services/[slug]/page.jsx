import businesses from "@/data/businesses";
import "./service-details.css";

import ServiceHero from "@/components/ServiceDetails/Hero/ServiceHero";
import ServiceTabs from "@/components/ServiceDetails/Tabs/ServiceTabs";
import ServiceOverview from "@/components/ServiceDetails/Overview/ServiceOverview";
import ServicePackages from "@/components/ServiceDetails/Packages/ServicePackages";
import HowItWorks from "@/components/ServiceDetails/HowItWorks/HowItWorks";
import ServiceBusinesses from "@/components/ServiceDetails/Businesses/ServiceBusinesses";
import ServiceFAQ from "@/components/ServiceDetails/FAQ/ServiceFAQ";

import ServiceEnquiry from "@/components/ServiceDetails/Sidebar/ServiceEnquiry";
import WhyChoose from "@/components/ServiceDetails/Sidebar/WhyChoose";
import NeedHelp from "@/components/ServiceDetails/Sidebar/NeedHelp";
import ProviderCard from "@/components/ServiceDetails/Sidebar/ProviderCard";

export default async function ServiceDetailsPage({ params }) {
  const { slug } = await params;

  const business = businesses.find((item) => item.slug === slug);

  if (!business) {
    return (
      <div style={{ padding: "60px", textAlign: "center" }}>
        <h1>404</h1>
        <p>Business not found.</p>
      </div>
    );
  }

  return (
    <main className="service-details-page">
      {/* Hero */}
      <ServiceHero business={business} />

      {/* Tabs */}
      <ServiceTabs business={business} />

      {/* Main Layout */}
      <div className="service-layout">
        {/* Left Content */}
        <div className="service-main">
          <ServiceOverview business={business} />

          <ServicePackages business={business} />

          <HowItWorks />

          <ServiceBusinesses business={business} />

          <ServiceFAQ business={business} />
        </div>

        {/* Right Sidebar */}
        <aside className="service-sidebar">
          <ServiceEnquiry business={business} />

          <WhyChoose />

          <NeedHelp />

          <ProviderCard business={business} />
        </aside>
      </div>
    </main>
  );
}
