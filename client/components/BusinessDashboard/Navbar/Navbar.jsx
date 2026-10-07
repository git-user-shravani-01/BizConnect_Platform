"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiShoppingCart, FiDownload } from "react-icons/fi";
import "./Navbar.css";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Categories", href: "/categories" },
  { label: "Cities", href: "/cities" },
  { label: "Offers", href: "/search" },
  { label: "For Business", href: "/register/business" },
  { label: "Pricing", href: "/pricing" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export default function Navbar() {
  const router = useRouter();

  const totalItems = 0;

  const handleCart = () => {
    router.push("/cart");
  };

  return (
    <nav className="navbar">
      <Link href="/" className="logo">
        <div className="logo-icon">📍</div>

        <div className="logo-text">
          <h2>BizConnect</h2>
          <span>INDIA</span>
        </div>
      </Link>

      <ul className="nav-links">
        {NAV_LINKS.map((link) => (
          <li key={link.label}>
            <Link href={link.href}>{link.label}</Link>
          </li>
        ))}
      </ul>

      <div className="nav-buttons">
        <button
          type="button"
          className="download-btn"
          onClick={() => alert("BizConnect App coming soon!")}
        >
          <FiDownload />
          Download App
        </button>

        <button
          type="button"
          className="cart-icon"
          onClick={handleCart}
          title="Cart"
          aria-label="Shopping Cart"
        >
          <FiShoppingCart />

          {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
        </button>

        <button
          type="button"
          className="login-btn"
          onClick={() => router.push("/login")}
        >
          Login
        </button>

        <button
          type="button"
          className="register-btn"
          onClick={() => router.push("/register/user")}
        >
          Register
        </button>
      </div>
    </nav>
  );
}
