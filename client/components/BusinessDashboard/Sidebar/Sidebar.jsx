"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  FiGrid,
  FiUser,
  FiBriefcase,
  FiLayers,
  FiPackage,
  FiImage,
  FiStar,
  FiMessageSquare,
  FiTag,
  FiPercent,
  FiSend,
  FiBarChart2,
  FiFileText,
  FiCreditCard,
  FiUsers,
  FiSettings,
  FiLogOut,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiHeadphones,
} from "react-icons/fi";

import "./Sidebar.css";

/* =========================================================
   BUSINESS NAVIGATION
========================================================= */

const businessMenu = [
  {
    label: "Dashboard",
    href: "/business/dashboard",
    icon: FiGrid,
  },
  {
    label: "Profile",
    href: "/business/dashboard/profile",
    icon: FiUser,
  },
  {
    label: "Business Details",
    href: "/business/dashboard/business-details",
    icon: FiBriefcase,
  },
  {
    label: "Services",
    href: "/business/dashboard/services",
    icon: FiLayers,
  },
  {
    label: "Products",
    href: "/business/dashboard/products",
    icon: FiPackage,
  },
  {
    label: "Gallery",
    href: "/business/dashboard/gallery",
    icon: FiImage,
  },
  {
    label: "Reviews",
    href: "/business/dashboard/user-reviews",
    icon: FiStar,
  },
  {
    label: "Leads / Enquiries",
    href: "/business/dashboard/leads",
    icon: FiMessageSquare,
  },
  {
    label: "Insights",
    href: "/business/dashboard/insights",
    icon: FiMessageSquare,
  },
  {
    label: "Reports",
    href: "/business/dashboard/reports",
    icon: FiMessageSquare,
  },
  {
    label: "Subscription & Billing",
    href: "/business/dashboard/subscription",
    icon: FiCreditCard,
  },
  {
    label: "Team & Permissions",
    href: "/business/dashboard/team",
    icon: FiUsers,
  },
  {
    label: "Settings",
    href: "/business/dashboard/settings",
    icon: FiSettings,
  },
];

/* =========================================================
   MARKETING NAVIGATION
========================================================= */

const marketingMenu = [
  {
    label: "Offers & Deals",
    href: "/business/dashboard/offers",
    icon: FiTag,
  },
  {
    label: "Coupons",
    href: "/business/dashboard/coupons",
    icon: FiPercent,
  },
  {
    label: "Advertise",
    href: "/business/dashboard/advertise",
    icon: FiSend,
  },
];

/* =========================================================
   ANALYTICS NAVIGATION
========================================================= */

const analyticsMenu = [
  {
    label: "Insights",
    href: "/business/dashboard/analytics",
    icon: FiBarChart2,
  },
  {
    label: "Reports",
    href: "/business/dashboard/reports",
    icon: FiFileText,
  },
];

/* =========================================================
   ACCOUNT NAVIGATION
========================================================= */

const accountMenu = [
  {
    label: "Subscription",
    href: "/business/dashboard/subscription",
    icon: FiCreditCard,
  },
  {
    label: "Settings",
    href: "/business/dashboard/settings",
    icon: FiSettings,
  },
];

/* =========================================================
   SIDEBAR
========================================================= */

export default function Sidebar({
  collapsed,
  setCollapsed,
  business,
  onNavigate,
}) {
  const pathname = usePathname();
  const router = useRouter();

  /* =======================================================
     LOGOUT
  ======================================================= */

  const handleLogout = () => {
    localStorage.removeItem("businessToken");

    router.push("/login/business");
  };

  /* =======================================================
     ACTIVE ROUTE
  ======================================================= */

  const isActive = (href) => {
    if (href === "/business/dashboard") {
      return pathname === href;
    }

    return pathname.startsWith(href);
  };

  /* =======================================================
     MENU RENDERER
  ======================================================= */

  const renderMenu = (items) => {
    return items.map((item) => {
      const Icon = item.icon;
      const active = isActive(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          className={`sidebar-item ${active ? "active" : ""}`}
          title={collapsed ? item.label : undefined}
          onClick={onNavigate}
        >
          <span className="sidebar-icon">
            <Icon />
          </span>

          {!collapsed && <span className="sidebar-label">{item.label}</span>}
        </Link>
      );
    });
  };

  /* =======================================================
     COLLAPSE
  ======================================================= */

  const handleCollapse = () => {
    setCollapsed((previous) => !previous);
  };

  return (
    <aside className={`business-sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* ===================================================
          LOGO
      =================================================== */}

      <div className="sidebar-logo-wrapper">
        <Link
          href="/business/dashboard"
          className="sidebar-logo"
          onClick={onNavigate}
        >
          <span className="sidebar-logo-box">B</span>

          {!collapsed && (
            <span className="logo-text">
              Biz<span>Connect</span>
            </span>
          )}
        </Link>

        <button
          type="button"
          className="collapse-btn"
          onClick={handleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
        </button>
      </div>

      {/* ===================================================
          BUSINESS SELECTOR
      =================================================== */}

      {!collapsed && (
        <div className="business-selector">
          <div className="business-avatar">
            {business?.businessName?.charAt(0)?.toUpperCase() || "B"}
          </div>

          <div className="business-selector-info">
            <strong>{business?.businessName || "Your Business"}</strong>

            <span>{business?.category || "Business"}</span>
          </div>

          <FiChevronDown className="business-selector-arrow" />
        </div>
      )}

      {/* ===================================================
          NAVIGATION
      =================================================== */}

      <nav
        className="sidebar-navigation"
        aria-label="Business dashboard navigation"
      >
        {/* BUSINESS */}

        {!collapsed && <p className="sidebar-section-title">BUSINESS</p>}

        <div className="sidebar-menu">{renderMenu(businessMenu)}</div>

        {/* MARKETING */}

        {!collapsed && <p className="sidebar-section-title">MARKETING</p>}

        <div className="sidebar-menu">{renderMenu(marketingMenu)}</div>

        {/* ANALYTICS */}

        {!collapsed && <p className="sidebar-section-title">ANALYTICS</p>}

        <div className="sidebar-menu">{renderMenu(analyticsMenu)}</div>

        {/* ACCOUNT */}

        {!collapsed && <p className="sidebar-section-title">ACCOUNT</p>}

        <div className="sidebar-menu">{renderMenu(accountMenu)}</div>
      </nav>

      {/* ===================================================
          SUPPORT
      =================================================== */}

      {!collapsed && (
        <div className="sidebar-support">
          <div className="support-icon">
            <FiHeadphones />
          </div>

          <div className="support-content">
            <strong>Need Help?</strong>

            <p>We're here to help you.</p>
          </div>

          <button type="button">Contact Support</button>
        </div>
      )}

      {/* ===================================================
          LOGOUT
      =================================================== */}

      <div className="sidebar-logout-wrapper">
        <button
          type="button"
          className="sidebar-item logout-item"
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
        >
          <span className="sidebar-icon">
            <FiLogOut />
          </span>

          {!collapsed && <span className="sidebar-label">Logout</span>}
        </button>
      </div>
    </aside>
  );
}
