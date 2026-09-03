"use client";

import {
  FiBriefcase,
  FiMapPin,
  FiMail,
  FiPhone,
  FiCheckCircle,
} from "react-icons/fi";

import "./BusinessProfileCard.css";

export default function BusinessProfileCard({ business }) {
  if (!business) {
    return null;
  }

  return (
    <section className="dashboard-panel business-profile-panel">
      {/* Header */}
      <div className="panel-header">
        <div>
          <h3>Business Profile</h3>
          <p>Your business information</p>
        </div>

        <button type="button" className="business-profile-edit-btn">
          Edit Profile
        </button>
      </div>

      {/* Profile Content */}
      <div className="business-profile-card-content">
        {/* Business Avatar */}
        <div className="business-profile-avatar">
          {business.businessName
            ? business.businessName.charAt(0).toUpperCase()
            : "B"}
        </div>

        {/* Business Information */}
        <div className="business-profile-info">
          <div className="business-profile-title-row">
            <h4>{business.businessName || "Business Name"}</h4>

            {business.isVerified && (
              <span className="business-verified-badge">
                <FiCheckCircle />
                Verified
              </span>
            )}
          </div>

          <span className="business-profile-category">
            {business.category || "Category"}

            {business.subCategory && <> • {business.subCategory}</>}
          </span>

          {/* Business Details */}
          <div className="business-profile-details">
            <div className="business-profile-detail">
              <FiBriefcase />
              <span>{business.businessType || "Business Type not added"}</span>
            </div>

            <div className="business-profile-detail">
              <FiMapPin />

              <span>
                {business.city || "City"}, {business.state || "State"}
              </span>
            </div>

            <div className="business-profile-detail">
              <FiMail />

              <span>{business.email || "Email not added"}</span>
            </div>

            <div className="business-profile-detail">
              <FiPhone />

              <span>{business.mobile || "Mobile not added"}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
