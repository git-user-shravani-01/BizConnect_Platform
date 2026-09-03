"use client";

import { FiCheckCircle, FiClock } from "react-icons/fi";

import "./BusinessStatusCard.css";

export default function BusinessStatusCard({ business }) {
  if (!business) {
    return null;
  }

  const verificationStatus = business.isVerified ? "Verified" : "Pending";
  const mobileStatus = business.isMobileVerified ? "Verified" : "Pending";

  return (
    <section className="dashboard-panel business-status-card">
      {/* Header */}
      <div className="panel-header">
        <div>
          <h3>Business Status</h3>
          <p>Account verification</p>
        </div>
      </div>

      {/* Status Content */}
      <div className="business-status-content">
        {/* Business Account */}
        <div className="business-status-row">
          <span>Business Account</span>

          <strong className="status-active">
            <FiCheckCircle />
            Active
          </strong>
        </div>

        {/* Business Verification */}
        <div className="business-status-row">
          <span>Business Verification</span>

          <strong
            className={business.isVerified ? "status-active" : "status-pending"}
          >
            {business.isVerified ? <FiCheckCircle /> : <FiClock />}
            {verificationStatus}
          </strong>
        </div>

        {/* Mobile Verification */}
        <div className="business-status-row">
          <span>Mobile Verification</span>

          <strong
            className={
              business.isMobileVerified ? "status-active" : "status-pending"
            }
          >
            {business.isMobileVerified ? <FiCheckCircle /> : <FiClock />}
            {mobileStatus}
          </strong>
        </div>

        {/* Profile Completion */}
        <div className="business-status-progress">
          <div className="business-status-progress-header">
            <span>Profile Completion</span>
            <strong>75%</strong>
          </div>

          <div className="business-status-progress-track">
            <div
              className="business-status-progress-value"
              style={{ width: "75%" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
