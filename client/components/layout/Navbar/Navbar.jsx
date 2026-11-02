"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FiShoppingCart, FiDownload, FiUser, FiMenu, FiX } from "react-icons/fi";

import "./Navbar.css";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const totalItems = 0;

  /*
   * Load logged-in user.
   */
  const loadUser = () => {
    try {
      const savedUser = localStorage.getItem("user");

      if (!savedUser) {
        setUser(null);
        return;
      }

      const parsedUser = JSON.parse(savedUser);

      console.log("NAVBAR LOGGED-IN USER:", parsedUser);

      setUser(parsedUser);
    } catch (error) {
      console.error("Navbar user loading error:", error);

      setUser(null);
    }
  };

  useEffect(() => {
    /*
     * Initial load
     */
    loadUser();

    /*
     * Login/logout event from this application.
     */
    window.addEventListener("bizconnect:auth-changed", loadUser);

    /*
     * Also listen for storage changes.
     */
    window.addEventListener("storage", loadUser);

    return () => {
      window.removeEventListener("bizconnect:auth-changed", loadUser);

      window.removeEventListener("storage", loadUser);
    };
  }, []);

  const handleCartClick = () => {
    window.location.href = "/cart";
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("businessToken");

    setUser(null);

    window.dispatchEvent(new Event("bizconnect:auth-changed"));

    window.location.href = "/";
  };

  /*
   * Determine dashboard according to role.
   */
  const getDashboard = () => {
    if (!user) {
      return {
        url: "/login",
        label: "Login",
      };
    }

    const role = String(user?.role || "").toLowerCase();

    /*
     * BUSINESS
     */
    if (role === "business") {
      return {
        url: "/business/dashboard/profile",
        label: "Business Dashboard",
      };
    }

    /*
     * ADMIN
     */
    if (
      role === "admin" ||
      role === "administrator" ||
      role === "super_admin" ||
      role === "super admin"
    ) {
      return {
        url: "/admin/dashboard",
        label: "Admin Dashboard",
      };
    }

    /*
     * NORMAL USER / CUSTOMER
     */
    return {
      url: "/user/profile",
      label: "My Dashboard",
    };
  };

  const dashboard = getDashboard();

  return (
    <nav className="navbar">
      {/* LOGO */}
      <Link href="/" className="logo" aria-label="BizConnect Home">
        <div className="logo-icon">📍</div>

        <div className="logo-text">
          <h2>BizConnect</h2>
          <span>INDIA</span>
        </div>
      </Link>

      {/* MOBILE MENU BUTTON */}
      <button
        type="button"
        className="mobile-menu-toggle"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <FiX /> : <FiMenu />}
      </button>

      {/* NAV LINKS */}
      <ul className={`nav-links ${menuOpen ? "nav-links-open" : ""}`} onClick={(event) => {
        if (event.target.closest("a")) setMenuOpen(false);
      }}>
        <li>
          <Link href="/">Home</Link>
        </li>

        <li>
          <Link href="/categories">Categories</Link>
        </li>

        <li>
          <Link href="/cities">Cities</Link>
        </li>

        <li>
          <Link href="/offers">Offers</Link>
        </li>

        <li>
          <Link href="/for-business">For Business</Link>
        </li>

        <li>
          <Link href="/pricing">Pricing</Link>
        </li>

        <li>
          <Link href="/about">About Us</Link>
        </li>

        <li>
          <Link href="/contact">Contact Us</Link>
        </li>
      </ul>

      {/* RIGHT SIDE */}
      <div className={`nav-buttons ${menuOpen ? "nav-buttons-open" : ""}`} onClick={(event) => { if (event.target.closest("a, button")) setMenuOpen(false); }}>
        {/* DOWNLOAD */}
        <button
          type="button"
          className="download-btn"
          onClick={() => {
            window.dispatchEvent(new Event("bizconnect:install"));
          }}
        >
          <FiDownload />
          Download App
        </button>

        {/* CART */}
        <button
          type="button"
          className="cart-icon"
          onClick={handleCartClick}
          title="Cart"
          aria-label="Cart"
        >
          <FiShoppingCart />

          {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
        </button>

        {/* LOGGED IN */}
        {user ? (
          <>
            <Link href={dashboard.url} className="login-btn">
              <FiUser />
              {dashboard.label}
            </Link>

            <button
              type="button"
              className="register-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            {/* NOT LOGGED IN */}
            <Link href="/login" className="login-btn">
              <FiUser />
              Login
            </Link>

            <Link href="/register/user" className="register-btn">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
