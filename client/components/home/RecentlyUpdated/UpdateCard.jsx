"use client";

import Image from "next/image";

export default function UpdateCard({ update, onClick }) {
  const imageSrc = update?.image || null;

  return (
    <article
      className="update-card"
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick?.();
        }
      }}
      role="link"
      tabIndex={0}
    >
      <div className="update-card-content">
        <strong className="update-business">
          {update?.businessName || "Business"}
        </strong>

        <h3>{update?.title || "Latest update"}</h3>

        <span className="update-type">{update?.type || "Update"}</span>

        <small>{update?.time || "Recently"}</small>
      </div>

      <div className="update-card-image">
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={update?.title || "Business update"}
            fill
            sizes="140px"
            className="update-image"
          />
        ) : (
          <div className="update-image-placeholder" />
        )}
      </div>
    </article>
  );
}
