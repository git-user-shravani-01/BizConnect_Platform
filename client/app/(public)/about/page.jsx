import "./about.css";

import Hero from "./components/Hero/Hero";
import StatsBar from "./components/StatsBar/StatsBar";
import Story from "./components/Story/Story";
import WhyChoose from "./components/WhyChoose/WhyChoose";
import Team from "./components/Team/Team";
import Testimonial from "./components/Testimonial/Testimonial";
import BusinessCTA from "./components/BusinessCTA/BusinessCTA";
export default function AboutPage() {
  return (
    <main className="about-page">
      <Hero />
      <StatsBar />
      <Story />
      <WhyChoose />
      <Team />
      <Testimonial />
      <BusinessCTA />
    </main>
  );
}
