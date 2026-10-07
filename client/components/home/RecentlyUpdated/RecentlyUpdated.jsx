"use client";

import "./RecentlyUpdated.css";
import { useRouter } from "next/navigation";
import UpdateCard from "./UpdateCard";

export default function RecentlyUpdated({ data = [] }) {
  const router = useRouter();

  const updates = Array.isArray(data) ? data : [];

  if (updates.length === 0) {
    return null;
  }

  const normalizedUpdates = updates.slice(0, 4).map((item, index) => {
    const businessId =
      item?.businessId ||
      item?.business?._id ||
      item?.business?.id ||
      item?.business?._id?.toString();

    return {
      ...item,

      id:
        item?._id ||
        item?.id ||
        item?.updateId ||
        businessId ||
        `update-${index}`,

      businessId,

      businessName:
        item?.businessName ||
        item?.business?.name ||
        item?.business?.businessName ||
        "Business",

      title: item?.title || item?.name || item?.description || "Latest Update",

      description: item?.description || item?.message || item?.content || "",

      type: item?.type || item?.updateType || item?.category || "Update",

      time: item?.time || item?.createdAt || item?.updatedAt || "Recently",

      image:
        item?.image ||
        item?.thumbnail ||
        item?.imageUrl ||
        item?.business?.image ||
        item?.business?.logo ||
        null,
    };
  });

  const openUpdate = (item) => {
    if (!item?.businessId) return;

    router.push(`/businesses/${encodeURIComponent(String(item.businessId))}`);
  };

  return (
    <section className="recently-updated">
      <div className="recently-updated-header">
        <div>
          <p className="recently-eyebrow">Latest from businesses</p>
          <h2>Recently Updated</h2>
        </div>

        <button
          type="button"
          className="recently-view-all"
          onClick={() => router.push("/businesses")}
        >
          <span>View All Updates</span>
          <span>→</span>
        </button>
      </div>

      <div className="recently-updated-grid">
        {normalizedUpdates.map((item) => (
          <UpdateCard
            key={String(item.id)}
            update={item}
            onClick={() => openUpdate(item)}
          />
        ))}
      </div>
    </section>
  );
}
