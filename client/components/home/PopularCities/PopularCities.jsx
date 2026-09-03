import "./PopularCities.css";

import cities from "@/constants/home/cities.data";
import CityCard from "./CityCard";

import { FaArrowRight } from "react-icons/fa";

export default function PopularCities() {
  return (
    <section className="popular-cities">
      <div className="cities-header">
        <div>
          <p className="section-subtitle">Browse Locations</p>
          <h2>Popular Cities</h2>
        </div>

        <button className="view-btn">
          View All
          <FaArrowRight />
        </button>
      </div>

      <div className="cities-grid">
        {cities.map((city) => (
          <CityCard key={city.id} city={city} />
        ))}
      </div>
    </section>
  );
}
