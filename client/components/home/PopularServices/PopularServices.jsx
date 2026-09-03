import "./PopularServices.css";
import services from "@/constants/home/services.data";
import ServiceCard from "./ServiceCard";
import { FaArrowRight } from "react-icons/fa";

export default function PopularServices() {
  return (
    <section className="popular-services">
      <div className="services-header">
        <div>
          <p className="section-subtitle">Most Popular Categories</p>

          <h2>Popular Services</h2>
        </div>

        <button className="view-btn">
          View All
          <FaArrowRight />
        </button>
      </div>

      <div className="services-grid">
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </section>
  );
}
