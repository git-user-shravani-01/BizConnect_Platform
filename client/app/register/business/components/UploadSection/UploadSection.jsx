"use client";

import "./UploadSection.css";

import { useRef } from "react";
import { FiUploadCloud, FiImage } from "react-icons/fi";

export default function UploadSection({ formData, handleChange }) {
  const logoRef = useRef(null);
  const bannerRef = useRef(null);

  return (
    <section className="upload-section">
      <h3 className="section-title">Business Documents</h3>

      <div className="upload-grid">
        {/* Business Logo */}

        <div className="upload-card">
          <label>Business Logo</label>

          <div className="upload-box">
            <FiImage className="upload-icon" />

            <h4>Upload Logo</h4>

            <p>PNG, JPG, JPEG or WEBP</p>

            <input
              ref={logoRef}
              type="file"
              name="logo"
              accept="image/*"
              hidden
              onChange={handleChange}
            />

            <button type="button" onClick={() => logoRef.current.click()}>
              <FiUploadCloud />
              Choose Logo
            </button>

            {formData.logo && (
              <span className="file-name">{formData.logo.name}</span>
            )}
          </div>
        </div>

        {/* Banner */}

        <div className="upload-card">
          <label>Business Banner</label>

          <div className="upload-box">
            <FiImage className="upload-icon" />

            <h4>Upload Banner</h4>

            <p>Recommended 1200 × 400</p>

            <input
              ref={bannerRef}
              type="file"
              name="banner"
              accept="image/*"
              hidden
              onChange={handleChange}
            />

            <button type="button" onClick={() => bannerRef.current.click()}>
              <FiUploadCloud />
              Choose Banner
            </button>

            {formData.banner && (
              <span className="file-name">{formData.banner.name}</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
