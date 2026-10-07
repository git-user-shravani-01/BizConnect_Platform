"use client";

import "./AddressDetails.css";

import { FiHome, FiMapPin } from "react-icons/fi";

export default function AddressDetails({ formData, handleChange }) {
  const handlePincodeChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);

    handleChange({
      target: {
        name: "pincode",
        value,
      },
    });
  };

  const handleCityChange = (e) => {
    // Allows letters, spaces, dots and hyphens only
    const value = e.target.value.replace(/[^A-Za-z\s.-]/g, "");

    handleChange({
      target: {
        name: "city",
        value,
      },
    });
  };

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
            value={formData.addressLine1 || ""}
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
            value={formData.addressLine2 || ""}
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
              value={formData.city || ""}
              onChange={handleCityChange}
              placeholder="Enter city"
              required
              autoComplete="address-level2"
            />
          </div>
        </div>

        <div className="form-group">
          <label>State *</label>

          <select
            className="select-box"
            name="state"
            value={formData.state || ""}
            onChange={handleChange}
            required
            autoComplete="address-level1"
          >
            <option value="">Select State</option>
            <option>Andhra Pradesh</option>
            <option>Arunachal Pradesh</option>
            <option>Assam</option>
            <option>Bihar</option>
            <option>Chhattisgarh</option>
            <option>Goa</option>
            <option>Gujarat</option>
            <option>Haryana</option>
            <option>Himachal Pradesh</option>
            <option>Jharkhand</option>
            <option>Karnataka</option>
            <option>Kerala</option>
            <option>Madhya Pradesh</option>
            <option>Maharashtra</option>
            <option>Manipur</option>
            <option>Meghalaya</option>
            <option>Mizoram</option>
            <option>Nagaland</option>
            <option>Odisha</option>
            <option>Punjab</option>
            <option>Rajasthan</option>
            <option>Sikkim</option>
            <option>Tamil Nadu</option>
            <option>Telangana</option>
            <option>Tripura</option>
            <option>Uttar Pradesh</option>
            <option>Uttarakhand</option>
            <option>West Bengal</option>
            <option>Delhi</option>
            <option>Jammu and Kashmir</option>
            <option>Ladakh</option>
            <option>Puducherry</option>
            <option>Chandigarh</option>
            <option>Andaman and Nicobar Islands</option>
            <option>Dadra and Nagar Haveli and Daman and Diu</option>
            <option>Lakshadweep</option>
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
            value={formData.pincode || ""}
            onChange={handlePincodeChange}
            placeholder="Enter 6-digit pincode"
            inputMode="numeric"
            maxLength={6}
            pattern="[1-9][0-9]{5}"
            required
            autoComplete="postal-code"
          />
        </div>
      </div>
    </section>
  );
}
