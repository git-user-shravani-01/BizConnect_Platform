"use client";

import Link from "next/link";
import "./ServiceCard.css";

function makeSlug(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function ServiceCard({ service }) {
  const name =
    service?.name || service?.title || service?.serviceName || "Service";

  const slug = service?.slug || makeSlug(name);

  const count = Number(
    service?.businessCount ?? service?.count ?? service?.businesses ?? 0,
  );

  return (
    <Link href={`/services/${slug}`} className="service-card">
      <div className="service-icon">
        {service?.icon ? (
          typeof service.icon === "string" ? (
            <span>{service.icon}</span>
          ) : (
            service.icon
          )
        ) : (
          <span>🛠️</span>
        )}
      </div>

      <h3>{name}</h3>

      <p>{count.toLocaleString("en-IN")} Businesses</p>
    </Link>
  );
}
