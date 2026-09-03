"use client";

import "./AddressDetails.css";

import { FiHome, FiMapPin } from "react-icons/fi";

export default function AddressDetails({ formData, handleChange }) {
  return (
    <section className="address-section">
      <h3 className="section-title">Business Address</h3>

      {/* Address Line 1 */}

      <div className="form-group">
        <label>Address Line 1 *</label>

        <div className="input-box">
          <FiHome />

          <input
            type="text"
            name="addressLine1"
            value={formData.addressLine1}
            onChange={handleChange}
            placeholder="Building No, Street, Area"
            required
          />
        </div>
      </div>

      {/* Address Line 2 */}

      <div className="form-group">
        <label>Address Line 2</label>

        <div className="input-box">
          <FiHome />

          <input
            type="text"
            name="addressLine2"
            value={formData.addressLine2}
            onChange={handleChange}
            placeholder="Landmark (Optional)"
          />
        </div>
      </div>

      {/* City + State */}

      <div className="two-column">
        <div className="form-group">
          <label>City *</label>

          <div className="input-box">
            <FiMapPin />

            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Enter city"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>State *</label>

          <select
            className="select-box"
            name="state"
            value={formData.state}
            onChange={handleChange}
            required
          >
            <option value="">Select State</option>
            <option>Maharashtra</option>
            <option>Gujarat</option>
            <option>Karnataka</option>
            <option>Delhi</option>
            <option>Goa</option>
            <option>Rajasthan</option>
            <option>Madhya Pradesh</option>
            <option>Telangana</option>
            <option>Tamil Nadu</option>
            <option>Kerala</option>
          </select>
        </div>
      </div>

      {/* Pincode */}

      <div className="form-group">
        <label>Pincode *</label>

        <div className="input-box">
          <FiMapPin />

          <input
            type="text"
            name="pincode"
            value={formData.pincode}
            onChange={handleChange}
            placeholder="Enter pincode"
            maxLength={6}
            required
          />
        </div>
      </div>
    </section>
  );
}
