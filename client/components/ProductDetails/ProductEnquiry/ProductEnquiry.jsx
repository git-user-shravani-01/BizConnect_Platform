"use client";

import "./ProductEnquiry.css";

import { useState } from "react";

export default function ProductEnquiry() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    quantity: 1,
    message: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log(form);
  };

  return (
    <div className="product-enquiry">
      <h3>Send Product Enquiry</h3>

      <p>Get the best quotation directly from the seller.</p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name</label>

          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Phone Number</label>

          <input
            type="text"
            name="phone"
            placeholder="9876543210"
            value={form.phone}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Email</label>

          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>City</label>

          <input
            type="text"
            name="city"
            placeholder="Enter your city"
            value={form.city}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Required Quantity</label>

          <input
            type="number"
            min="1"
            name="quantity"
            value={form.quantity}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Message</label>

          <textarea
            rows="4"
            name="message"
            placeholder="Write your requirement..."
            value={form.message}
            onChange={handleChange}
          />
        </div>

        <button className="send-btn">Send Enquiry</button>
      </form>
    </div>
  );
}
