"use client";

// ==========================================
// Imports
// ==========================================

import { FiShoppingCart } from "react-icons/fi";
import "./Navbar.css";

// ==========================================
// Navbar Component
// ==========================================

export default function Navbar() {
  // Temporary cart count
  const totalItems = 0;

  const handleCartClick = () => {
    alert("Cart module will be connected soon.");
  };

  return (
    <nav className="navbar">
      {/* ==========================
          Logo
      ========================== */}

      <div className="logo">
        <div className="logo-icon">📍</div>

        <div className="logo-text">
          <h2>BizConnect</h2>
          <span>INDIA</span>
        </div>
      </div>

      {/* ==========================
          Navigation
      ========================== */}

      <ul className="nav-links">
        <li>Home</li>
        <li>Categories</li>
        <li>Cities</li>
        <li>Offers</li>
        <li>For Business</li>
        <li>Pricing</li>
        <li>About Us</li>
        <li>Contact Us</li>
      </ul>

      {/* ==========================
          Right Section
      ========================== */}

      <div className="nav-buttons">
        <button className="download-btn">⬇ Download App</button>

        <div className="cart-icon" onClick={handleCartClick} title="Cart">
          <FiShoppingCart />

          {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
        </div>

        <button className="login-btn">Login</button>

        <button className="register-btn">Register</button>
      </div>
    </nav>
  );
}
