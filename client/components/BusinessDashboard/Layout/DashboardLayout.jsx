"use client";

import { useState } from "react";

import Sidebar from "../Sidebar/Sidebar";

import "./DashboardLayout.css";

export default function DashboardLayout({ business, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMobileMenuClose = () => {
    setMobileOpen(false);
  };

  const handleSidebarNavigate = () => {
    setMobileOpen(false);
  };

  return (
    <div
      className={`business-dashboard-layout ${
        collapsed ? "sidebar-collapsed" : ""
      }`}
    >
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

      {mobileOpen && (
        <button
          type="button"
          className="dashboard-overlay"
          onClick={handleMobileMenuClose}
          aria-label="Close navigation"
        />
      )}

      <div className="dashboard-main-area">
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
