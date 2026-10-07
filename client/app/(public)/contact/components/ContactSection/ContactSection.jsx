import "./ContactSection.css";

import { FiMapPin, FiPhone, FiMail, FiMessageCircle } from "react-icons/fi";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaXTwitter,
} from "react-icons/fa6";

export default function ContactSection() {
  return (
    <section className="contact-section">
      <div className="container">
        <div className="contact-card">
          {/* LEFT */}

          <div className="contact-left">
            <h2>Get in Touch</h2>

            <p>
              Choose the best way to reach us. We're here to help you with
              everything you need.
            </p>

            <div className="info-item">
              <div className="icon">
                <FiMapPin />
              </div>

              <div>
                <h4>Our Office</h4>

                <span>
                  BizConnect India Pvt. Ltd.
                  <br />
                  Office No. 502, 5th Floor, Geras Imperium Rise, Hinjewadi
                  Phase 2, Pune - 411057, Maharashtra, India
                </span>
              </div>
            </div>

            <div className="info-item">
              <div className="icon">
                <FiPhone />
              </div>

              <div>
                <h4>Phone</h4>

                <span>
                  +91 12345 67890
                  <br />
                  Mon - Sat : 9:00 AM - 7:00 PM
                </span>
              </div>
            </div>

            <div className="info-item">
              <div className="icon">
                <FiMail />
              </div>

              <div>
                <h4>Email</h4>

                <span>
                  hello@bizconnectindia.com
                  <br />
                  support@bizconnectindia.com
                </span>
              </div>
            </div>

            <div className="info-item">
              <div className="icon">
                <FiMessageCircle />
              </div>

              <div>
                <h4>WhatsApp</h4>

                <span>
                  +91 12345 67890
                  <br />
                  Chat with us on WhatsApp
                </span>
              </div>
            </div>

            <div className="socials">
              <a>
                <FaFacebookF />
              </a>
              <a>
                <FaInstagram />
              </a>
              <a>
                <FaLinkedinIn />
              </a>
              <a>
                <FaYoutube />
              </a>
              <a>
                <FaXTwitter />
              </a>
            </div>
          </div>

          {/* RIGHT */}

          <div className="contact-right">
            <h2>Send Us a Message</h2>

            <p>
              Fill out the form below and our team will get back to you shortly.
            </p>

            <form>
              <div className="form-grid">
                <input placeholder="Your Name" />

                <input placeholder="Email Address" />

                <input placeholder="Phone Number" />

                <select>
                  <option>Select a Subject</option>

                  <option>Business</option>

                  <option>Support</option>

                  <option>Feedback</option>
                </select>
              </div>

              <textarea
                rows="7"
                placeholder="Tell us more about your query..."
              />

              <button type="submit">Send Message</button>

              <small>
                🔒 Your information is secure and will never be shared.
              </small>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
