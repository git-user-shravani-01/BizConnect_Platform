"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";
import UpdateCard from "@/components/home/RecentlyUpdated/UpdateCard";
import fallbackBusinesses from "@/constants/home/businesses.data";

import "./recently-updated.css";

export default function RecentlyUpdatedPage() {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUpdates = async () => {
      try {
        const response = await api.get("/businesses/recent");

        const data = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];

        setUpdates(data);
      } catch (error) {
        console.error("Recently updated businesses error:", error);

        // Keep the existing UI working if backend is unavailable.
        setUpdates(fallbackBusinesses);
      } finally {
        setLoading(false);
      }
    };

    loadUpdates();
  }, []);

  return (
    <main className="recently-updated-page">
      <section className="recently-updated-header">
        <div>
          <p className="recently-updated-subtitle">Latest Updates</p>

          <h1>Recently Updated</h1>

          <p className="recently-updated-description">
            Discover the latest services, products and offers from businesses on
            BizConnect.
          </p>
        </div>
      </section>

      <section className="recently-updated-list">
        <div className="recently-updated-grid">
          {loading ? (
            <>
              <div className="recent-card-skeleton" />
              <div className="recent-card-skeleton" />
              <div className="recent-card-skeleton" />
              <div className="recent-card-skeleton" />
            </>
          ) : updates.length > 0 ? (
            updates.map((item, index) => (
              <UpdateCard
                key={item?._id || item?.id || item?.businessId || index}
                update={item}
              />
            ))
          ) : (
            <div className="recently-updated-empty">
              No recent updates available.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
