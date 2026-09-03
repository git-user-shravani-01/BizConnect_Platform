"use client";

import "./BusinessDetails.css";

import { FiBriefcase, FiCalendar, FiUsers, FiFileText } from "react-icons/fi";

export default function BusinessDetails({ formData, handleChange }) {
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
            value={formData.businessName}
            onChange={handleChange}
            placeholder="Enter your business name"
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
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select business category</option>
            <option>Restaurant</option>
            <option>Hospital</option>
            <option>Hotel</option>
            <option>Education</option>
            <option>Shopping</option>
            <option>Automobile</option>
          </select>
        </div>

        <div className="form-group">
          <label>Sub Category *</label>

          <select
            className="select-box"
            name="subCategory"
            value={formData.subCategory}
            onChange={handleChange}
          >
            <option value="">Select sub category</option>
            <option>Veg Restaurant</option>
            <option>Clinic</option>
            <option>School</option>
            <option>Mall</option>
            <option>Garage</option>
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
              value={formData.employees}
              onChange={handleChange}
              placeholder="Number of Employees"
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
              value={formData.gstNumber}
              onChange={handleChange}
              placeholder="Enter GST Number"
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
              value={formData.panNumber}
              onChange={handleChange}
              placeholder="Enter PAN Number"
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
            value={formData.registrationNumber}
            onChange={handleChange}
            placeholder="Registration Number"
          />
        </div>
      </div>

      {/* Description */}

      <div className="form-group">
        <label>Business Description *</label>

        <textarea
          rows={5}
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Tell us about your business..."
        />
      </div>
    </section>
  );
}
