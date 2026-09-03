import "./RecentlyUpdated.css";

import updates from "@/constants/home/updates.data";
import UpdateCard from "./UpdateCard";

import { FaArrowRight } from "react-icons/fa";

export default function RecentlyUpdated() {
  return (
    <section className="recently-updated">
      <div className="recent-header">
        <div>
          <p className="section-subtitle">Latest Updates</p>

          <h2>Recently Updated</h2>
        </div>

        <button className="view-btn">
          View All Updates
          <FaArrowRight />
        </button>
      </div>

      <div className="updates-grid">
        {updates.map((update) => (
          <UpdateCard key={update.id} update={update} />
        ))}
      </div>
    </section>
  );
}
