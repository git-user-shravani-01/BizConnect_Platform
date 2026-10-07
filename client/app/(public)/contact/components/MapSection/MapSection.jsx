import "./MapSection.css";

import {
  FiHeadphones,
  FiBriefcase,
  FiMessageSquare,
  FiChevronRight,
} from "react-icons/fi";

export default function MapSection() {
  return (
    <section className="map-section">
      <div className="container">
        <div className="map-grid">
          {/* LEFT */}

          <div className="map-card">
            <iframe
              title="BizConnect India"
              src="https://maps.google.com/maps?q=Hinjewadi%20Pune&t=&z=13&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
            ></iframe>
          </div>

          {/* RIGHT */}

          <div className="other-connect">
            <h2>Other Ways to Connect</h2>

            <p>You can also reach out to us on</p>

            <div className="connect-list">
              <div className="connect-item">
                <div className="connect-left">
                  <div className="connect-icon">
                    <FiHeadphones />
                  </div>

                  <div>
                    <h4>Customer Support</h4>

                    <span>
                      For help with businesses, listings or platform issues
                    </span>
                  </div>
                </div>

                <FiChevronRight />
              </div>

              <div className="connect-item">
                <div className="connect-left">
                  <div className="connect-icon">
                    <FiBriefcase />
                  </div>

                  <div>
                    <h4>Business Partnership</h4>

                    <span>
                      Want to grow your business with BizConnect India?
                    </span>
                  </div>
                </div>

                <FiChevronRight />
              </div>

              <div className="connect-item">
                <div className="connect-left">
                  <div className="connect-icon">
                    <FiMessageSquare />
                  </div>

                  <div>
                    <h4>Feedback & Suggestions</h4>

                    <span>
                      We value your feedback to improve your experience.
                    </span>
                  </div>
                </div>

                <FiChevronRight />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
