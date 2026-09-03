"use client";

import { useState } from "react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

import "./DashboardLayout.css";

export default function DashboardLayout({ business, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // =========================================
  // Close mobile sidebar
  // =========================================
  const handleMobileMenuClose = () => {
    setMobileOpen(false);
  };

  // =========================================
  // Open mobile sidebar
  // =========================================
  const handleMobileMenuOpen = () => {
    setMobileOpen(true);
  };

  // =========================================
  // Handle sidebar navigation
  // =========================================
  const handleSidebarNavigate = () => {
    setMobileOpen(false);
  };

  return (
    <div
      className={`business-dashboard-layout ${
        collapsed ? "sidebar-collapsed" : ""
      }`}
    >
      {/* =========================================
          SIDEBAR
      ========================================= */}

      <div
        className={`dashboard-sidebar-wrapper ${
          mobileOpen ? "mobile-open" : ""
        }`}
      >
        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          business={business}
          onNavigate={handleSidebarNavigate}
        />
      </div>

      {/* =========================================
          MOBILE OVERLAY
      ========================================= */}

      {mobileOpen && (
        <button
          type="button"
          className="dashboard-overlay"
          onClick={handleMobileMenuClose}
          aria-label="Close navigation"
        />
      )}

      {/* =========================================
          MAIN DASHBOARD AREA
      ========================================= */}

      <div className="dashboard-main-area">
        <Navbar business={business} onMenuClick={handleMobileMenuOpen} />

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
