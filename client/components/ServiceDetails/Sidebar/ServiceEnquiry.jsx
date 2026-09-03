"use client";

import "./ServiceEnquiry.css";

import { useState } from "react";

export default function ServiceEnquiry({ business }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log({
      business: business.businessName,
      ...formData,
    });

    alert("Enquiry Submitted Successfully!");

    setFormData({
      name: "",
      phone: "",
      email: "",
      city: "",
      message: "",
    });
  };

  return (
    <div className="service-enquiry">
      <h3>Send Enquiry</h3>

      <p>Get the best quotation from verified service providers.</p>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Your Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="tel"
          name="phone"
          placeholder="Mobile Number"
          value={formData.phone}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
        />

        <input
          type="text"
          name="city"
          placeholder="City"
          value={formData.city}
          onChange={handleChange}
          required
        />

        <textarea
          rows="5"
          name="message"
          placeholder={`I'm looking for ${business.category} service...`}
          value={formData.message}
          onChange={handleChange}
        />

        <button type="submit">Send Enquiry</button>
      </form>
    </div>
  );
}
