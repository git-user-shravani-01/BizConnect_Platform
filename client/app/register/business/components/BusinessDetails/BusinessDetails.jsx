"use client";

import "./BusinessDetails.css";

import { FiBriefcase, FiCalendar, FiUsers, FiFileText } from "react-icons/fi";

export default function BusinessDetails({ formData, handleChange }) {
  const currentYear = new Date().getFullYear();

  const handleYearChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 4);

    handleChange({
      target: {
        name: "yearEstablished",
        value,
      },
    });
  };

  const handleEmployeesChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 7);

    handleChange({
      target: {
        name: "employees",
        value,
      },
    });
  };

  const handleGSTChange = (e) => {
    const value = e.target.value
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase()
      .slice(0, 15);

    handleChange({
      target: {
        name: "gstNumber",
        value,
      },
    });
  };

  const handlePANChange = (e) => {
    const value = e.target.value
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase()
      .slice(0, 10);

    handleChange({
      target: {
        name: "panNumber",
        value,
      },
    });
  };

  const handleRegistrationChange = (e) => {
    const value = e.target.value.replace(/[^a-zA-Z0-9\-\/]/g, "").slice(0, 30);

    handleChange({
      target: {
        name: "registrationNumber",
        value,
      },
    });
  };

  return (
    <section className="business-section">
      <h3 className="section-title">Business Details</h3>

      {/* Business Name */}
      <div className="form-group">
        <label>Business Name *</label>

        <div className="input-box">
          <FiBriefcase />

          <input
            type="text"
            name="businessName"
            value={formData.businessName || ""}
            onChange={handleChange}
            placeholder="Enter your business name"
            minLength={2}
            maxLength={100}
            required
          />
        </div>
      </div>

      {/* Category */}
      <div className="two-column">
        <div className="form-group">
          <label>Business Category *</label>

          <select
            className="select-box"
            name="category"
            value={formData.category || ""}
            onChange={handleChange}
            required
          >
            <option value="">Select business category</option>
            <option value="Restaurant">Restaurant</option>
            <option value="Hospital">Hospital</option>
            <option value="Hotel">Hotel</option>
            <option value="Education">Education</option>
            <option value="Shopping">Shopping</option>
            <option value="Automobile">Automobile</option>
          </select>
        </div>

        <div className="form-group">
          <label>Sub Category *</label>

          <select
            className="select-box"
            name="subCategory"
            value={formData.subCategory || ""}
            onChange={handleChange}
            required
          >
            <option value="">Select sub category</option>
            <option value="Veg Restaurant">Veg Restaurant</option>
            <option value="Clinic">Clinic</option>
            <option value="School">School</option>
            <option value="Mall">Mall</option>
            <option value="Garage">Garage</option>
          </select>
        </div>
      </div>

      {/* Business Type */}
      <div className="form-group">
        <label>Business Type *</label>

        <div className="radio-group">
          {[
            "Private Limited",
            "LLP",
            "Partnership",
            "Proprietorship",
            "Other",
          ].map((type) => (
            <label key={type}>
              <input
                type="radio"
                name="businessType"
                value={type}
                checked={formData.businessType === type}
                onChange={handleChange}
                required={type === "Private Limited"}
              />

              {type}
            </label>
          ))}
        </div>
      </div>

      {/* Year + Employees */}
      <div className="two-column">
        <div className="form-group">
          <label>Year Established *</label>

          <div className="input-box">
            <FiCalendar />

            <input
              type="number"
              name="yearEstablished"
              value={formData.yearEstablished}
              onChange={handleChange}
              placeholder="Select year"
              min="1800"
              max={new Date().getFullYear()}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Number of Employees *</label>

          <div className="input-box">
            <FiUsers />

            <input
              type="text"
              name="employees"
              value={formData.employees || ""}
              onChange={handleEmployeesChange}
              placeholder="Number of Employees"
              inputMode="numeric"
              maxLength={7}
              required
            />
          </div>
        </div>
      </div>

      {/* GST + PAN */}
      <div className="two-column">
        <div className="form-group">
          <label>GST Number</label>

          <div className="input-box">
            <FiFileText />

            <input
              type="text"
              name="gstNumber"
              value={formData.gstNumber || ""}
              onChange={handleGSTChange}
              placeholder="Enter GST Number"
              maxLength={15}
              pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]"
              autoComplete="off"
            />
          </div>
        </div>

        <div className="form-group">
          <label>PAN Number</label>

          <div className="input-box">
            <FiFileText />

            <input
              type="text"
              name="panNumber"
              value={formData.panNumber || ""}
              onChange={handlePANChange}
              placeholder="Enter PAN Number"
              maxLength={10}
              pattern="[A-Z]{5}[0-9]{4}[A-Z]"
              autoComplete="off"
            />
          </div>
        </div>
      </div>

      {/* Registration */}
      <div className="form-group">
        <label>Business Registration Number</label>

        <div className="input-box">
          <FiFileText />

          <input
            type="text"
            name="registrationNumber"
            value={formData.registrationNumber || ""}
            onChange={handleRegistrationChange}
            placeholder="Registration Number"
            maxLength={30}
            autoComplete="off"
          />
        </div>
      </div>

      {/* Description */}
      <div className="form-group">
        <label>Business Description *</label>

        <textarea
          rows={5}
          name="description"
          value={formData.description || ""}
          onChange={handleChange}
          placeholder="Tell us about your business..."
          minLength={10}
          maxLength={1000}
          required
        />
      </div>
    </section>
  );
}
