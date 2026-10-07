"use client";

import { useRouter } from "next/navigation";
import RecentlyUpdated from "@/components/home/RecentlyUpdated/RecentlyUpdated";

export default function UpdatesPage() {
  const router = useRouter();

  return (
    <main className="updates-page">
      <div className="updates-page-container">
        <button
          type="button"
          className="updates-back"
          onClick={() => router.back()}
        >
          ← Back
        </button>

        <div className="updates-page-heading">
          <span>BizConnect</span>
          <h1>Recently Updated</h1>
          <p>
            Explore the latest services, products, offers and business updates.
          </p>
        </div>

        <RecentlyUpdated />
      </div>
    </main>
  );
}
