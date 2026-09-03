import "./Breadcrumb.css";
import Link from "next/link";
import { FaChevronRight } from "react-icons/fa";

export default function Breadcrumb() {
  return (
    <section className="breadcrumb">
      <div className="breadcrumb-container">
        <Link href="/">Home</Link>

        <FaChevronRight />

        <span>Search</span>

        <FaChevronRight />

        <span className="active">Car Service</span>
      </div>
    </section>
  );
}