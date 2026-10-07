import "./contact.css";

import Hero from "./components/Hero/Hero";
import ContactSection from "./components/ContactSection/ContactSection";
import MapSection from "./components/MapSection/MapSection";
import FAQBanner from "./components/FAQBanner/FAQBanner";

export default function ContactPage() {
  return (
    <main className="contact-page">
      <Hero />
      <ContactSection />
      <MapSection />
      <FAQBanner />
    </main>
  );
}
