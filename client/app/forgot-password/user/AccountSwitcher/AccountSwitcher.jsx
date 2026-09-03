import "./AccountSwitcher.css";
import Link from "next/link";
import { FiUser, FiBriefcase } from "react-icons/fi";

export default function AccountSwitcher({ active }) {
  return (
    <div className="account-switcher">
      <Link
        href="/forgot-password/user"
        className={`switch-btn ${active === "user" ? "active" : ""}`}
      >
        <FiUser />
        User Account
      </Link>

      <Link
        href="/forgot-password/business"
        className={`switch-btn ${active === "business" ? "active" : ""}`}
      >
        <FiBriefcase />
        Business Account
      </Link>
    </div>
  );
}
