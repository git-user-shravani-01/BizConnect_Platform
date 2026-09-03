import "./SearchSection.css";
import {
  FiSearch,
  FiMapPin,
  FiBriefcase,
  FiTool,
  FiShoppingBag,
} from "react-icons/fi";

export default function SearchSection() {
  return (
    <section className="search-section">
      <div className="search-card">
        {/* Tabs */}
        <div className="search-tabs">
          <button className="active">
            <FiBriefcase />
            Businesses
          </button>

          <button>
            <FiTool />
            Services
          </button>

          <button>
            <FiShoppingBag />
            Products
          </button>
        </div>

        {/* Search Inputs */}
        <div className="search-row">
          <div className="search-input">
            <FiSearch className="search-icon" />

            <input
              type="text"
              placeholder="Search businesses, services or products..."
            />
          </div>

          <div className="location-box">
            <FiMapPin />
            <span>Current Location</span>
          </div>

          <button className="search-btn">Search</button>
        </div>

        {/* Trending */}
        <div className="trending-searches">
          <span>Trending Searches:</span>

          <button>Car Services</button>
          <button>Dentist</button>
          <button>Restaurants</button>
          <button>Tiles</button>
          <button>Interior Designer</button>
          <button>AC Repair</button>
          <button>Laptop</button>
          <button>Salon</button>
          <button>Hotel</button>
          <button>Hospital</button>
        </div>
      </div>
    </section>
  );
}
