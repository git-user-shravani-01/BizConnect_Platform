"use client";

import {
  FiMenu,
  FiBell,
  FiChevronDown,
  FiExternalLink,
  FiUser,
} from "react-icons/fi";

import "./Navbar.css";

export default function Navbar({ business, onMenuClick }) {
  const ownerName = business?.ownerName || "Business Owner";

  return (
    <header className="business-navbar">
      {/* =================================
          LEFT SECTION
      ================================= */}
      <div className="navbar-left">
        {/* Mobile Menu */}
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <FiMenu />
        </button>

        {/* Welcome Message */}
        <div className="welcome-section">
          <h1>Welcome back, {ownerName} 👋</h1>

          <p>Here's what's happening with your business today.</p>
        </div>
      </div>

      {/* =================================
          RIGHT SECTION
      ================================= */}
      <div className="navbar-right">
        {/* View Public Profile */}
        <button type="button" className="public-profile-btn">
          <span className="public-profile-icon">
            <FiUser />
          </span>

          <span>View Public Profile</span>

          <FiExternalLink />
        </button>

        {/* Notifications */}
        <button
          type="button"
          className="notification-btn"
          aria-label="Notifications"
        >
          <FiBell />

          <span className="notification-count">3</span>
        </button>

        <div className="navbar-divider" />

        {/* Business Profile */}
        <button type="button" className="navbar-profile">
          <div className="navbar-avatar">
            {ownerName.charAt(0).toUpperCase()}
          </div>

          <div className="navbar-business-info">
            <strong>{ownerName}</strong>

            <span>Business Owner</span>
          </div>

          <FiChevronDown className="profile-chevron" />
        </button>
      </div>
    </header>
  );
}
