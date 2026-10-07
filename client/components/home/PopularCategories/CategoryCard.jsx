"use client";

import "./CategoryCard.css";
import { useRouter } from "next/navigation";
import {
  FaCar,
  FaUtensils,
  FaHospital,
  FaGraduationCap,
  FaSpa,
  FaHome,
  FaDesktop,
  FaShoppingCart,
  FaBuilding,
} from "react-icons/fa";

const iconMap = {
  automobile: FaCar,
  automative: FaCar,
  automotive: FaCar,
  restaurant: FaUtensils,
  restaurants: FaUtensils,
  hospital: FaHospital,
  hospitals: FaHospital,
  education: FaGraduationCap,
  beauty: FaSpa,
  construction: FaHome,
  electronics: FaDesktop,
  "home services": FaHome,
  grocery: FaShoppingCart,
  groceries: FaShoppingCart,
  "real estate": FaBuilding,
};

const slugify = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function CategoryCard({ category }) {
  const router = useRouter();

  const categoryName = category?.name || "Category";

  const Icon =
    category?.icon && typeof category.icon === "function"
      ? category.icon
      : iconMap[categoryName.toLowerCase()] || FaBuilding;

  const slug =
    category?.slug ||
    slugify(categoryName) ||
    category?.id ||
    category?._id;

  const count =
    category?.count ??
    category?.businessCount ??
    category?.businesses ??
    "";

  const handleClick = () => {
    if (!slug) return;

    router.push(
      `/categories/${encodeURIComponent(slug)}`,
    );
  };

  return (
    <button
      type="button"
      className="category-card"
      onClick={handleClick}
    >
      <div
        className="category-icon"
        style={{
          background: category?.color || "#EAFBF3",
          color: category?.iconColor || "#07834F",
        }}
      >
        <Icon />
      </div>

      <h3>{categoryName}</h3>

      <p>
        {typeof count === "number"
          ? `${count}+ Businesses`
          : count || "Explore businesses"}
      </p>
    </button>
  );
}