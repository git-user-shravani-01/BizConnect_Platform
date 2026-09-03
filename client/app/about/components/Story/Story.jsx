import "./Story.css";
import Image from "next/image";
import {
  FiSearch,
  FiSend,
  FiTrendingUp,
  FiTarget,
  FiEye,
} from "react-icons/fi";

export default function Story() {
  return (
    <section className="story-section">
      <div className="story-grid">
        <div className="story-image">
          <Image
            src="/images/about/india-map.jpg"
            alt="India Map"
            width={550}
            height={420}
          />
        </div>

        <div className="story-content">
          <span className="section-tag">OUR STORY</span>

          <h2>Built in India, for India</h2>

          <p>
            BizConnect India was founded with a simple goal — to bridge the gap
            between businesses and local customers. Whether it's a small shop in
            your neighborhood or a large enterprise, we believe every business
            deserves to be discovered.
          </p>

          <p>
            We are on a mission to create a reliable and transparent ecosystem
            where businesses grow and customers get the best choices.
          </p>

          <div className="story-features">
            <div className="feature-card">
              <FiSearch />
              <div>
                <h4>Discover</h4>
                <p>Find businesses, services and products near you.</p>
              </div>
            </div>

            <div className="feature-card">
              <FiSend />
              <div>
                <h4>Connect</h4>
                <p>Contact, enquire and connect in one click.</p>
              </div>
            </div>

            <div className="feature-card">
              <FiTrendingUp />
              <div>
                <h4>Grow</h4>
                <p>Businesses grow with visibility and trust.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mission-wrapper">
        <div className="mission-card">
          <div className="mission-icon">
            <FiTarget />
          </div>

          <div>
            <span>OUR MISSION</span>
            <p>
              To empower businesses with visibility, credibility and growth
              opportunities while helping customers discover the best around
              them.
            </p>
          </div>
        </div>

        <div className="mission-card">
          <div className="mission-icon">
            <FiEye />
          </div>

          <div>
            <span>OUR VISION</span>
            <p>
              To become India's most trusted and comprehensive platform for
              businesses, services and products connecting every locality.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
